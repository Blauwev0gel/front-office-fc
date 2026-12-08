#!/usr/bin/env python3
"""Build a licensed, versioned real-world starting database for the simulator.
Source: OpenFootballBase-Data (Wikipedia CC BY-SA 4.0, Wikidata CC0,
OpenFootball historical results CC0). Ratings, finances and contracts are models.
"""
import argparse, datetime as dt, hashlib, json, math, pathlib, shutil, tarfile, tempfile
from collections import defaultdict
import duckdb

LEAGUES = [
    ("ENG-PL","Premier League","ENG",1,20,1570),("ENG-CH","Championship","ENG",2,24,1390),
    ("ESP-LL","La Liga","ESP",1,20,1560),("ESP-SD","Segunda División","ESP",2,22,1370),
    ("ITA-SA","Serie A","ITA",1,20,1545),("ITA-SB","Serie B","ITA",2,20,1360),
    ("DEU-BL","Bundesliga","DEU",1,18,1545),("DEU-B2","2. Bundesliga","DEU",2,18,1375),
    ("FRA-L1","Ligue 1","FRA",1,18,1515),("FRA-L2","Ligue 2","FRA",2,18,1335),
    ("NLD-ED","Eredivisie","NLD",1,18,1460)]
SEASON="2026/27"
SNAPSHOT=dt.date(2026,12,3)
RELEASE="data-1.38.1"
BASE={x[0]:x[5] for x in LEAGUES}
LEAGUE_IDS=set(BASE)
IN_SQL="("+",".join("'"+x+"'" for x in sorted(LEAGUE_IDS))+")"

def norm(s): return str(s or "").strip()
def clamp(v,lo,hi): return max(lo,min(hi,v))
def stable(s): return int(hashlib.sha256(str(s).encode()).hexdigest()[:8],16)/0xffffffff
def date(s):
    try: return dt.date.fromisoformat(str(s)[:10])
    except (ValueError,TypeError): return None
def age_at(s):
    b=date(s)
    return SNAPSHOT.year-b.year-((SNAPSHOT.month,SNAPSHOT.day)<(b.month,b.day)) if b else None
def money(v): return int(round(v/1000))*1000

def main(archive,output):
    with tarfile.open(archive,"r:*") as tar, tempfile.TemporaryDirectory() as td:
        members=[m for m in tar.getmembers() if m.isfile()]
        def member(path):
            found=[m for m in members if m.name.lstrip("./")==path or m.name.endswith("/"+path)]
            if len(found)!=1: raise RuntimeError(f"Expected one archive member for {path}; got {len(found)}")
            return found[0]
        manifest=json.load(tar.extractfile(member("manifest.json")))
        season=manifest["seasons"][SEASON]
        paths={}
        def unpack(key,entry):
            if isinstance(entry,str): entry={"path":entry}
            src=member(entry["path"])
            dest=pathlib.Path(td)/(key+".parquet")
            with tar.extractfile(src) as f, dest.open("wb") as out: shutil.copyfileobj(f,out)
            if entry.get("sha256"):
                got=hashlib.sha256(dest.read_bytes()).hexdigest()
                if got!=entry["sha256"]: raise RuntimeError(f"Checksum mismatch: {key}")
            paths[key]=str(dest)
        for k in ("squad","club_season"): unpack(k,season["files"][k])
        for k in ("club","birth","coach","career","national","match","stat_club"):
            if k in manifest["tables"]: unpack(k,manifest["tables"][k])
        db=duckdb.connect()
        def rows(k,sql="SELECT * FROM read_parquet(?)",args=()):
            if k not in paths: return []
            cur=db.execute(sql,[paths[k],*args])
            names=[d[0] for d in cur.description]
            return [dict(zip(names,x)) for x in cur.fetchall()]
        cs=rows("club_season","SELECT * FROM read_parquet(?) WHERE competition IN "+IN_SQL)
        squads=rows("squad","SELECT * FROM read_parquet(?) WHERE competition IN "+IN_SQL)
        clubs_meta={r["wikipedia_title"]:r for r in rows("club","SELECT wikipedia_title,wikidata_qid,name_en,name_local,city,stadium,stadium_capacity,colors_hex,wikipedia_en_url FROM read_parquet(?) WHERE wikipedia_title IS NOT NULL")}
        selected={r["club"]:r for r in cs}
        for code,name,country,tier,n,base in LEAGUES:
            actual=sum(r["competition"]==code for r in cs)
            if actual!=n: raise RuntimeError(f"{name}: expected {n} clubs, source returned {actual}")
        birth={r["player_qid"]:r["birth_date"] for r in rows("birth","SELECT player_qid,birth_date FROM read_parquet(?) WHERE precision=11")}
        coaches={}
        for r in rows("coach"):
            start,end=date(r.get("start_date")),date(r.get("end_date"))
            if start and start<=SNAPSHOT and (not end or end>=SNAPSHOT):
                old=coaches.get(r["club"])
                if not old or start>date(old["start_date"]): coaches[r["club"]]=r
        qids={r["player_qid"] for r in squads if norm(r.get("player_qid"))}
        career=defaultdict(list)
        for r in rows("career","SELECT player_qid,club_qid,club_link,seq,start_year,end_year,loan,apps,goals FROM read_parquet(?)"):
            if r["player_qid"] in qids: career[r["player_qid"]].append(r)
        caps=defaultdict(int)
        for r in rows("national","SELECT player_qid,sum(coalesce(caps,0)) AS caps FROM read_parquet(?) WHERE NOT regexp_matches(lower(coalesce(team_name,'')), 'under|u[ -]?[0-9]|olympic|youth') GROUP BY player_qid"):
            caps[r["player_qid"]]=int(r["caps"] or 0)
        recent=defaultdict(int)
        for r in rows("stat_club","SELECT player_qid,sum(coalesce(apps,0)) AS apps FROM read_parquet(?) WHERE regexp_matches(coalesce(season,''),'2025.?(26|2026)') AND lower(coalesce(competition_group,''))='league' GROUP BY player_qid"):
            recent[r["player_qid"]]=int(r["apps"] or 0)
        ratings={}
        games=rows("match","SELECT competition,home_club,away_club,ft_home,ft_away,match_date FROM read_parquet(?) WHERE competition IN "+IN_SQL+" AND ft_home IS NOT NULL AND ft_away IS NOT NULL AND match_date>=DATE '2023-07-01' AND match_date<=DATE '2026-12-03' ORDER BY match_date,match_id")
        used_games=0
        for g in games:
            h,a=g["home_club"],g["away_club"]
            if not h or not a or h==a: continue
            base=BASE[g["competition"]]
            rh,ra=ratings.get(h,base),ratings.get(a,base)
            expected=1/(1+10**((ra-rh-55)/400))
            result=1 if g["ft_home"]>g["ft_away"] else .5 if g["ft_home"]==g["ft_away"] else 0
            k=20*(1+.12*min(3,abs(g["ft_home"]-g["ft_away"])))
            delta=k*(result-expected)
            ratings[h],ratings[a]=rh+delta,ra-delta
            used_games+=1
        by_identity=defaultdict(list); excluded_left=0
        for r in squads:
            if r["club"] not in selected or not norm(r.get("player")): continue
            if r.get("stint")=="left_mid": excluded_left+=1; continue
            # Wikidata IDs distinguish namesakes; unresolved identities stay distinct by club.
            key=norm(r.get("player_qid")) or "name:"+r["club"]+":"+norm(r["player"]).casefold()
            by_identity[key].append(r)
        duplicate_rows=0; unresolved_cross_club=0
        active=defaultdict(list)
        for key,rs in by_identity.items():
            if len(rs)>1: duplicate_rows+=len(rs)-1
            qid=norm(rs[0].get("player_qid"))
            current=sorted([c for c in career.get(qid,[]) if (c.get("start_year") or 0)<=2026],key=lambda c:(c.get("start_year") or 0,c.get("seq") or 0),reverse=True)
            latest=current[0] if current else {}
            def priority(r):
                cm=clubs_meta.get(r["club"],{})
                career_match=bool((latest.get("club_qid") and latest["club_qid"]==cm.get("wikidata_qid")) or latest.get("club_link")==r["club"])
                move=1 if r.get("stint") in ("loan_in","arrived_mid") else 0
                return (norm(r.get("stint_date")),move,career_match,r.get("shirt_number") is not None,len(norm(r.get("listed_in"))),r["club"])
            if len({r["club"] for r in rs})>1:
                unresolved_cross_club+=1
            r=max(rs,key=priority)
            active[r["club"]].append((key,r))
        out=[]; missing_age=missing_pos=0
        for c in sorted(cs,key=lambda r:(r["competition"],r["club"])):
            title=c["club"]; cm=clubs_meta.get(title,{})
            code=c["competition"]; spec=next(x for x in LEAGUES if x[0]==code)
            elo=ratings.get(title,BASE[code])
            club_rating=clamp(55+(elo-1200)/17,43,91)
            players=[]
            for key,r in sorted(active[title],key=lambda a:(a[1].get("shirt_number") or 999,a[1]["player"])):
                qid=norm(r.get("player_qid"))
                b=birth.get(qid); age=age_at(b)
                if age is not None and not 14<=age<=55: age=None; b=None
                pos=norm(r.get("position")).upper()
                if pos not in ("GK","DF","MF","FW"): pos="UNK"; missing_pos+=1
                if age is None: missing_age+=1
                a=age if age is not None else 25
                apps=sum(max(0,int(x.get("apps") or 0)) for x in career.get(qid,[]) if (x.get("start_year") or 0)<=2026)
                senior_caps=caps.get(qid,0)
                exp=min(7,math.log1p(apps)*1.12)
                recent_bonus=min(4,recent.get(qid,0)/9)
                age_adj=-max(0,23-a)*.75-max(0,a-32)*.65
                rating=round(clamp(club_rating-7+exp+recent_bonus+min(4,math.log1p(senior_caps)*.8)+age_adj+(stable(key)-.5)*7,38,94))
                age_factor=clamp(1.25-(a-23)*.04,.28,1.5)
                value=money(clamp(210000*math.exp((rating-55)/7.8)*age_factor,25000,190000000))
                wage=int(round(clamp(700*math.exp((rating-55)/8.3)*(1 if spec[3]==1 else .68),300,400000)/100))*100
                players.append({"id":key,"name":r["player"],"age":age,"birth":b,"pos":pos,"nation":norm(r.get("nationality")),"number":r.get("shirt_number"),"real":True,"rating":rating,"value":value,"wage":wage,"contractEnd":2027+int(stable(key+":contract")*4),"appsReal":apps,"capsReal":senior_caps,"source":{"lang":r.get("source_lang"),"title":r.get("source_title"),"revision":r.get("source_revid")},"stint":r.get("stint")})
            coach=coaches.get(title)
            capacity=cm.get("stadium_capacity")
            out.append({"id":title,"name":cm.get("name_en") or title,"league":code,"country":spec[2],"tier":spec[3],"elo":round(elo),"rating":round(club_rating),"stadium":cm.get("stadium"),"capacity":capacity,"city":cm.get("city"),"colors":cm.get("colors_hex"),"source":cm.get("wikipedia_en_url"),"coach":None if not coach else {"id":coach.get("coach_qid") or "coach:"+coach["coach_name"],"name":coach["coach_name"],"since":str(coach["start_date"]),"real":True},"players":players,"sourceSquadRows":int(c.get("players") or 0)})
        league_list=[{"id":code,"name":name,"country":country,"tier":tier,"size":size,"clubs":[c["id"] for c in out if c["league"]==code]} for code,name,country,tier,size,_ in LEAGUES]
        total=sum(len(c["players"]) for c in out)
        small=[{"club":c["name"],"players":len(c["players"])} for c in out if len(c["players"])<18]
        if len(out)!=216 or total<3500 or any(len(c["players"])<11 for c in out):
            raise RuntimeError(f"Insufficient source coverage: {len(out)} clubs, {total} players; small squads: {small}")
        data={"meta":{"release":RELEASE,"snapshot":str(SNAPSHOT),"season":SEASON,"sourceGeneratedAt":manifest.get("generated_at"),"license":"CC BY-SA 4.0 (derived roster data); Wikidata and OpenFootball results CC0","sourceUrl":"https://github.com/florentfougeres/OpenFootballBase-Data","clubCount":len(out),"playerCount":total,"verifiedCoachRows":sum(c["coach"] is not None for c in out),"missingAge":missing_age,"missingPosition":missing_pos,"excludedDepartures":excluded_left,"deduplicatedRows":duplicate_rows,"crossClubConflicts":unresolved_cross_club,"historicalMatchesUsed":used_games,"smallSquads":small,"note":"December 2026 roster snapshot used for an alternate full season, not a reconstruction of actual August squads or results. Names, memberships, ages and coaches are sourced where available; ratings, values, wages, contracts, finances and future events are modelled. Cross-club duplicates resolved by recorded movement and career evidence; unresolved source identities and missing attributes remain visible."},"leagues":league_list,"clubs":out}
        extend_pyramid(data)
        extend_continental(data)
        pathlib.Path(output).write_text(json.dumps(data,ensure_ascii=False,separators=(",",":")),encoding="utf-8")
        print(json.dumps(data["meta"],ensure_ascii=False,indent=2))
def extend_pyramid(data):
    """FA 2026/27 initial allocations and EFL/KKD membership.
    All supplementary squad identities, ratings, stadium capacities and financial values
    are clearly marked as generated; they are not asserted to be real players."""
    extra=json.loads(pathlib.Path(__file__).with_name("pyramid_allocations.json").read_text(encoding="utf-8"))
    seen={c["id"] for c in data["clubs"]}
    for l in extra["leagues"]:
        tier=l["tier"]; country=l["country"]; ids=[]
        base={2:64,3:60,4:55,5:50,6:46,7:42,8:38,9:34,10:31}[tier]
        capacity={2:6500,3:8500,4:5500,5:3500,6:2200,7:1500,8:1000,9:650,10:400}[tier]
        for name in l["clubs"]:
            cid="allocation:"+l["id"]+":"+name
            if cid in seen: raise RuntimeError("Duplicate allocation "+cid)
            seen.add(cid); ids.append(cid)
            rating=round(clamp(base+(stable(cid)-.5)*9,25,79))
            reserve=name.startswith("Jong ") or any(x in name.casefold() for x in (" reserves"," u23"," development")) or name.endswith(" B")
            players=[]
            for j,pos in enumerate(["GK"]*3+["DF"]*7+["MF"]*7+["FW"]*5):
                pid="generated:initial:"+cid+":"+str(j+1)
                a=18+int(stable(pid+":age")*16)
                pr=round(clamp(rating+(stable(pid)-.5)*10,25,85))
                wage=round(max(10,700*math.exp((pr-55)/8.3)*(1 if tier<=4 else .6 if tier<=6 else .3 if tier<=8 else .12)))
                value=max(500,round(210000*math.exp((pr-55)/7.8)*clamp(1.25-(a-23)*.04,.28,1.5)*(1 if tier<=4 else .75 if tier<=6 else .45 if tier<=8 else .2)))
                players.append({"id":pid,"name":"Generated "+pos+" "+str(j+1),"age":a,"birth":None,"pos":pos,"nation":country,"number":j+1,"real":False,"rating":pr,"value":value,"wage":wage,"contractEnd":2027+int(stable(pid+":contract")*3),"appsReal":0,"capsReal":0,"source":None,"stint":"generated_initial"})
            data["clubs"].append({"id":cid,"name":name,"league":l["id"],"country":country,"tier":tier,"region":l["region"],"reserve":reserve,"elo":round(1200+(rating-55)*17),"rating":rating,"stadium":None,"capacity":round(capacity*(.65+stable(cid+":ground")*.7)),"capacityModelled":True,"city":None,"colors":None,"source":extra["sources"][0] if country=="ENG" and tier>=5 else extra["sources"][1 if country=="ENG" else 2],"coach":None,"players":players,"sourceSquadRows":0,"generatedSquad":True})
        data["leagues"].append({"id":l["id"],"name":l["name"],"country":country,"tier":tier,"region":l["region"],"size":len(ids),"clubs":ids})
    meta=data["meta"]
    meta["realPlayerCount"]=meta["playerCount"]
    meta["clubCount"]=len(data["clubs"])
    meta["playerCount"]=sum(len(c["players"]) for c in data["clubs"])
    meta["generatedPlayerCount"]=meta["playerCount"]-meta["realPlayerCount"]
    meta["allocationSources"]=extra["sources"]
    meta["note"]+=" England levels 3–10 and Dutch level 2 use sourced club allocations with generated starting squads, estimated facilities and no verified coaches. Initial FA allocations are not a December audit."
    if meta["clubCount"]!=1280 or len(data["leagues"])!=62: raise RuntimeError("Unexpected pyramid size")


def extend_continental(data):
    """Alternate-world league allocations, not verified 2026/27 memberships.
    Club names are real; all added starting squads and attributes are modelled."""
    specs=[
      ("PRT","Portugal","Primeira Liga",72,"Benfica|Porto|Sporting CP|Braga|Vitória Guimarães|Boavista|Famalicão|Rio Ave|Gil Vicente|Estoril|Moreirense|Arouca"),
      ("BEL","Belgium","Belgian First Division",69,"Club Brugge|Anderlecht|Genk|Gent|Union Saint-Gilloise|Antwerp|Standard Liège|Mechelen|Cercle Brugge|Westerlo|Charleroi|OH Leuven"),
      ("SCO","Scotland","Scottish Premiership",64,"Celtic|Rangers|Aberdeen|Hearts|Hibernian|Dundee|Dundee United|Kilmarnock|Motherwell|St Mirren|Ross County|St Johnstone"),
      ("TUR","Türkiye","Süper Lig",69,"Galatasaray|Fenerbahçe|Beşiktaş|Trabzonspor|Başakşehir|Konyaspor|Antalyaspor|Sivasspor|Alanyaspor|Kasımpaşa|Rizespor|Kayserispor"),
      ("AUT","Austria","Austrian Bundesliga",65,"Red Bull Salzburg|Sturm Graz|Rapid Wien|Austria Wien|LASK|Wolfsberger AC|Hartberg|Altach|WSG Tirol|Blau-Weiß Linz|Grazer AK|Austria Klagenfurt"),
      ("SUI","Switzerland","Swiss Super League",65,"Young Boys|Basel|Zürich|Servette|Lugano|St Gallen|Luzern|Lausanne-Sport|Grasshoppers|Sion|Winterthur|Yverdon")
    ]
    for country,label,league,base,names in specs:
        code=country+"-TOP"; ids=[]
        for j,name in enumerate(names.split("|")):
            cid="continental:"+country+":"+name;ids.append(cid)
            rating=round(clamp(base+9-j*1.35+(stable(cid)-.5)*5,45,85))
            players=[]
            for k,pos in enumerate(["GK"]*3+["DF"]*7+["MF"]*7+["FW"]*5):
                pid="generated:initial:"+cid+":"+str(k)
                a=18+int(stable(pid+":age")*16)
                pr=round(clamp(rating+(stable(pid)-.5)*12,35,90))
                players.append({"id":pid,"name":"Generated "+pos+" "+str(k),"age":a,"birth":None,"pos":pos,"nation":country,"real":False,"rating":pr,"value":money(210000*math.exp((pr-55)/7.8)),"wage":max(300,round(700*math.exp((pr-55)/8.3))),"contractEnd":2027+int(stable(pid+":contract")*3),"appsReal":0,"capsReal":0,"source":None,"stint":"generated_initial"})
            data["clubs"].append({"id":cid,"name":name,"country":country,"league":code,"tier":1,"rating":rating,"elo":round(1200+(rating-55)*17),"capacity":max(5000,round(10000+(rating-55)*900)),"capacityModelled":True,"generatedSquad":True,"players":players,"sourceSquadRows":0})
        data["leagues"].append({"id":code,"name":league,"country":country,"tier":1,"size":len(ids),"clubs":ids,"modelledAllocation":True})
    m=data["meta"];m["clubCount"]=len(data["clubs"]);m["playerCount"]=sum(len(c["players"]) for c in data["clubs"]);m["generatedPlayerCount"]=m["playerCount"]-m["realPlayerCount"]
    m["note"]+=" Six supplementary European leagues use illustrative club allocations, generated squads and modelled attributes; not verified current league membership."

if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("archive")
    p.add_argument("output")
    a=p.parse_args()
    main(a.archive,a.output)
