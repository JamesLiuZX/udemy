import json
S={"type":"Who actually owns your Apple shares and why does the register say something else","marks":"Highlight this line circle the number and strike the old one","line":"Prices rose then the whole market fell and we zoom out to see it","bars":"Banks lead and then we focus on one of them","units":"Out of one hundred people twelve own shares directly","split":"The fee is split into three parts and the first part matters","flow":"You send an order to the broker and the broker sends it on to the clearing house","time":"In 1968 the paper piled up and by 1973 there was a depository","odo":"Two point three trillion dollars"}
out=[];t=0
for k,v in S.items():
    ws=v.split();d=max(4.5,len(ws)*0.38+1.2)
    out.append({"id":k,"start":round(t,3),"end":round(t+d,3),"cues":{},"words":[{"w":w,"s":round(.4+i*.38,3),"e":round(.4+i*.38+.33,3)} for i,w in enumerate(ws)]});t+=d
json.dump({"fps":30,"duration":t,"scenes":out},open("build/timing.json","w"))
