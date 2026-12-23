export default {transition:'push',scenes:{
 a(s){s.html('<h1 class="t-display abs" style="left:120px;top:300px">Who owns this?</h1>');const sp=s.split('h1',{type:'words',mask:'words'});s.tl.from(sp.words,{yPercent:110,stagger:.08,duration:.7},'who');s.sfx('thump','owns');s.drift();},
 b(s){s.html('<div class="t-mega abs center fill" style="font-stretch:62%">Second</div>');s.tl.fromTo('.t-mega',{fontStretch:'62%'},{fontStretch:'125%',duration:2.4,ease:'inout'},0.4)}
}}
