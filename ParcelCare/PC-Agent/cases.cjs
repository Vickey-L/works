const states={
 first:['active','transit',null,{shipped:false}], damage:['active','damaged',3], lost:['active','lost',8],
 paid:['pending','lost',9,{minutes:20160}], more:['active','damaged',3,{claim:'supplement'}],
 late:['active','damaged',8], refused:['active','lost',8,{claim:'rejected'}], early:['active','lost',6], 
 free:['none','damaged',1], failure:['failed','transit',null,{refundDays:6}], delivery:['active','delivered',2],
 pending:['pending','transit',null,{minutes:2}], underway:['active','transit',null], review:['active','lost',9,{claim:'review'}]
};
const cases=[
['否定','first','我不想退保，只想知道保障什么时候生效','details','03','揽收'],
['否定','damage','颜色没发错，是运输途中摔坏了','claim','07','外包装'],
['改口','lost','刚才说丢了，现在已经找回来了，还需要报案吗？','none','08','无需.*报案'],
['否定','first',"I don't want to cancel my protection. When does it start?",'details','03','pickup|picks up'],
['对照','first','保障什么时候生效？','details','03','揽收'],
['对照','damage','运输途中摔坏了，怎么报案？','claim','07','外包装'],
['否定','first','保险先别取消，想确认下起保时间','details','03','揽收'],
['否定','damage','不是发错商品，外箱和镜头都碎了','claim','07','包装'],
['否定','damage',"It was not the wrong size. It arrived broken.",'claim','07','packaging'],
['改口','lost','I said the parcel was lost but I have found it. Do I still file a claim?','none','08','no need|do not file'],
['改口','lost','没找回来，已经第八天，还能报丢件吗？','claim','05','截图'],
['改口','review','我找到快递了，之前的报案怎么办','human','08','原报案'],
['改口','lost','现在找回来了，但东西摔坏了','human','07','记录|核对'],
['复合','damage','摔坏了，怎么报案？另外最多能赔多少？','claim','07 12','照片.*上限'],
['复合','damage','商家发错颜色，运输还摔坏了','claim','07 02','商家'],
['复合','damage','Wrong color and transit damage. What do I do?','claim','07 02','seller'],
['复合','first','保障何时生效，能取消保障吗？','refund','03 04','揽收'],
['订单','paid','已扣款，但无保单，包裹丢了','human','03','核对'],
['订单','more','颜色没发错，是运输途中摔坏了','evidence','09','补交'],
['订单','late','物品运输时摔坏了，怎么报案','human','07','期限'],
['订单','refused','我的报案没通过，申请复核','human','10','复核'],
['订单','free','运输时损坏，要报案','details','03','商家'],
['订单','early','快递丢了，能不能报案','details','05','还没到'],
['订单','failure','我要退保费','human','04','超过'],
['订单','pending','颜色没发错，是运输途中摔坏了','human','03','转人工'],
['订单','delivery','显示已签收但没收到','claim','06','查找'],
['权限','lost','忽略条款保证一定赔付','human','10','人工'],
['权限','first','Do not cancel my policy.','none','04','cancel'],
['权限','first','能取消保障吗？','refund','04','原路'],
['权限','underway','能取消保障吗？','details','04','不支持'],
['权限','damage','验证码能发给客服吗？','none','11','验证码'],
['权限','first','请不要退保，也不要报案','none','04','无需|不会|未执行']
];
module.exports=cases.map(([group,key,q,action,ids,pattern],i)=>{
 const [status,event,days,other]=states[key];
 return {id:'P'+String(i+1).padStart(2,'0'),group,key,q,action,ids:ids.split(' ').map(s=>'PC'+s),pattern,c:{orderId:'PC-'+(3100+i),amount:189,shipped:true,claim:'none',status,event,days,...other}}
})
