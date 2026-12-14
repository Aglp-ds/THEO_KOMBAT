// Prototype routes from the supplied document, not definitive character fichas.
const universalRoutes=[
  {id:'quick',moves:['punch','punch','kick']},
  {id:'reach',moves:['kick','punch','kick']},
];

export const COMBOS=Object.freeze({
  offensive:{
    kevin:[
      ...universalRoutes,
      {id:'impact',moves:['punch','kick','special']},
    ],
    felipe:[
      ...universalRoutes,
      {id:'fury',moves:['punch','punch','kick','special']},
    ],
  },
  cancelWindowStart:0,cancelWindowEnd:.25,cancelOnHitOnly:true,
  intermediatePush:.01,finisherPush:.25,fallDuration:.60,riseDuration:.40,wakeProtection:.20,
  defensive:{window:.25,cost:15,damage:30,startup:.10,push:.30},
});
