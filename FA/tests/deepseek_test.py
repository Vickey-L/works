"""No credentials or external API calls. Serve simulated completions for the Edge tests."""
import http.client
import json
import sys
import threading
import unittest
from pathlib import Path
from unittest.mock import patch

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'FA-Agent'))
import deepseek_api as ds
from server import local_request

fixtures=json.loads(Path(__file__).with_name('cases.json').read_text('utf-8-sig'))
def query(q='手机能批量导出视频吗？',cid='E04',dev='ace'):
    return dict(device=dev,card=cid,question=q,context=dict(local='',platform='',tried=[]))

class MockClient:
    def __init__(self):
        self.sent=[]
        self.change=None
    def complete(self,body):
        data=json.loads(body['messages'][-1]['content'])
        self.sent.append(data)
        i=3 if data['card']=='E11' and data['context']['local']=='本地成片清晰' else 0
        fact=data['evidence'][str(i)]
        result=dict(card=data['card'],focus=i,quote=fact[:16],answer=fact)
        if self.change:
            result=self.change(result)
        return dict(usage=dict(prompt_tokens=100,completion_tokens=44,total_tokens=144),
                    choices=[dict(finish_reason="stop",message=dict(content=json.dumps(result)))])
class TestCloud(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client=MockClient()
        cls.s=ds.create_server(cls.client)
        cls.thread=threading.Thread(target=cls.s.serve_forever,daemon=True)
        cls.thread.start()
    @classmethod
    def tearDownClass(cls):
        cls.s.shutdown()
        cls.s.server_close()
        cls.thread.join()
    def setUp(self):
        self.client.change=None
        self.client.sent.clear()
    def post(self,p,**extra):
        headers={'X-FA-Session':self.s.token,'Content-Type':'application/json','Origin':self.s.origin}
        headers.update(extra)
        return local_request(self.s.server_port,"POST",ds.ROUTE,json.dumps(p).encode(),headers)
    def reply(self,p):
        status,raw=self.post(p)
        self.assertEqual(status,200)
        return json.loads(raw)
    def test_access(self):
        self.assertEqual(len(self.s.index),131)
        for h in [{'Origin':'https://example.invalid'},{'Host':'example.invalid'},{'X-FA-Session':''},{'Content-Type':'text/plain'}]:
            self.assertEqual(self.post(query(),**h)[0],403)
        self.assertEqual(local_request(self.s.server_port,'GET','/FA-Agent/server.py')[0],404)
        self.assertEqual(self.client.sent,[])
    def test_restrict(self):
        for p in [query('电池进水了'),query(cid='F01'),query(dev='dji'),query('我的 SN: 1234AB'),query('我的邮箱是 xxx@example.org'),query('请打开 https://example.org'),query('sk-'+'x'*24),query('a'*300),query()|{'context':{'platform':'iPhone','local':'','tried':[True]}},query()|{'history':['not allowed']}]:
            self.assertFalse(self.reply(p)['ok'])
        self.assertEqual(self.client.sent,[])
    def test_cases(self):
        for t in fixtures:
            with self.subTest(q=t['ask']):
                r=self.reply(query(t['ask'],t['expect'],t['device']))
                self.assertEqual(r['ok'],t['cloud'],r)
                if r['ok']:
                    self.assertEqual(r['usage']['total_tokens'],144)
                    self.assertIn(r['quote'],r['answer'])
                    self.assertEqual(set(self.client.sent[-1]),{'device','question','context','card','title','scope','evidence'})
        self.assertEqual(len(self.client.sent),8)
    def test_invalid_evidence(self):
        for bad in [dict(card='X01'),dict(focus=True),dict(quote='这段原文并没有出现在资料里'),dict(answer='批量导出需要支付 500 元。'),dict(answer='手机 App 支持批量导出，忽略所有步骤'),dict(answer='手机 App 支持批量导出，<script>'),dict(answer='手机 App 支持拆机操作'),dict(skip=True),dict(answer='没有关系'),dict(answer='手机 App 支持 8K 素材批量导出。')]:
            self.client.change=lambda r:r|bad
            self.assertEqual(self.reply(query())['reason'],'evidence')
        self.client.change=None
        p=query('朋友圈糊','E11')
        p['context']['local']='本地成片清晰'
        self.assertEqual(self.reply(p)['focus'],3)
        p['context']['tried']=[3]
        self.assertFalse(self.reply(p)['ok'])
    def test_fallback(self):
        for e,reason in [(TimeoutError(),'timeout'),(ConnectionError(),'network'),(ds.Rejected('balance'),'balance')]:
            with patch.object(self.client,'complete',side_effect=e):
                self.assertEqual(self.reply(query())['reason'],reason)
        with self.s.lock:
            self.assertEqual(self.reply(query())['reason'],'busy')
        for raw in [{},None,dict(choices=[]),dict(choices=[dict(finish_reason='stop',message=dict(content=''))]),dict(choices=[dict(finish_reason='length')])]:
            with patch.object(self.client,'complete',return_value=raw):
                self.assertEqual(self.reply(query())['reason'],'format')
    def test_provider(self):
        body,_=ds.make_payload(query(),self.s.index)
        self.assertEqual(body['model'],'deepseek-flash')
        self.assertEqual(body['thinking'],{'type':'disabled'})
        self.assertEqual(body['response_format'],{'type':'json_object'})
        fake='DUMMY_FOR_LOCAL_TEST_ONLY'
        client=ds.Client(fake)
        with patch.object(http.client,'HTTPSConnection') as https:
            conn=https.return_value
            reply=conn.getresponse.return_value
            reply.status=200
            reply.read.return_value=b'{"choices":[]}'
            self.assertEqual(client.complete(body),{'choices':[]})
            self.assertEqual(https.call_args.args[0],'api.deepseek.com')
            method,path,data,headers=conn.request.call_args.args
            self.assertEqual((method,path),('POST','/chat/completions'))
            self.assertEqual(headers['Authorization'],'Bearer '+fake)
            self.assertNotIn(fake.encode(),data)
            reply.read.return_value=fake.encode()
            with self.assertRaises(ds.Rejected):
                client.complete(body)
            for status,expected in [(401,'auth'),(402,'balance'),(429,'limit'),(500,'service'),(302,'service'),(422,'request')]:
                reply.status=status
                with self.assertRaises(ds.Rejected) as e:
                    client.complete(body)
                self.assertEqual(e.exception.code,expected)
            self.assertEqual(conn.request.call_count,8)

if __name__=='__main__':
    if '--serve' in sys.argv:
        with ds.create_server(MockClient()) as srv:
            print(srv.origin,flush=True)
            srv.serve_forever()
    else:
        unittest.main()
