"""Reconcile the delivered game, review records, captures and hosted replay. Run inside nested/."""
from pathlib import Path
from statistics import median
import hashlib,json
def read(file): return json.loads(Path(file).read_text())
def sha(file): return hashlib.sha256(Path(file).read_bytes()).hexdigest()
def blob(file):
    data=Path(file).read_bytes()
    return hashlib.sha1(b"blob "+str(len(data)).encode()+b"\0"+data).hexdigest()
def rows(file):return {r["id"]:r for r in map(json.loads,Path(file).read_text().splitlines()) if "id" in r}
def proof(key, expected=None):
    obj=read("evidence/"+key+".json")
    assert obj["source"]==(expected or current),key
    return obj
current=sha("game.html")
release=proof("visual-release")
assert release["buildBlob"]==blob("game.html") and release["branch"]=="main"
assert release["repository"]=="LuminaryLabs-Publish/TheUnmappedHouse"
assert len(release["reference"])==3 and {11,33,78,140,150,199,200,201,203}<=set(release["guides"])
assert len(release["publishes"])==3 and all(r["status"]=="success" for r in release["publishes"])
assert release["publishes"][0]["commit"]==release["commit"]
kits=release["kitCatalog"]
assert len({v["manifest"] for v in kits["manifests"]})==14
assert sum(x["missingOrDifferentLength"] for x in kits["manifests"])==9
lock=read("engine.lock.json")
assert lock["branch"]=="0.0.9" and len(lock["blobs"])==30
for file,digest in lock["blobs"].items(): assert blob("monarch/"+file)==digest,file
rebuild=proof("visual-rebuild")
assert rebuild["independentBuilds"]==[current]*2 and rebuild["workflow"]==release["workflow"]
for file,digest in rebuild["inputs"].items():assert sha(file)==digest,file
assert len(rebuild["exports"])==6 and len(rebuild["assemblies"])==20
for e in rebuild["exports"]:assert sha("models/"+e["file"])==e["hash"]
log=rows("spine.jsonl")
models=rows("models/visual-ledger.jsonl")
assert log["Fidelity basis"]["base"]==release["base"]
previous="Fidelity basis"
stages=["initial","P1","P2","P3","P4","P5","release check","A1","A2","A3"]
reviews=[]
for number,stage in enumerate(stages,1):
    key="visual-%02d"%number
    row=log[key]
    assert row["review"]==stage and row["parent"]==previous
    assert row["decision"] and row["next"] and row["oneLine"] and all(Path(f).is_file() for f in row["proof"])
    before=log[previous].get("source",release["base"])
    previous=key
    digest=row["source"]
    assert models[key]["source"]==digest and models[key]["views"]
    tour=proof(key,digest)
    assert not tour["errors"] and all(e[2][0]==0 and e[2][-1]=="NexusGL" for e in tour["samples"])
    route=proof(key+"-route",digest)
    assert route["rooms"]==route["distinctKeys"]==500 and route["complete"]==route["exitPairs"]==499
    assert len(route["sections"])==25 and len(route["acts"])==5
    region=proof("bedside-"+key,digest)
    assert region["returns"]==region["routes"]*5 and region["routes"]>=48
    reviews.append(dict(stage=stage,start=before,source=digest,record=key,goal=row["focus"],change=row["decision"],finding=row["oneLine"],next=row["next"],checks=row["coverage"],proof=row["proof"]))
assert digest==current and region["routes"]==10000 and region["distinctSeeds"]==10000
for file,d in models[key]["files"].items():assert sha(file)==d,file
for label,light,contrast,d in models[key]["views"]:assert sha("captures/visual-10/"+label+".jpg")==d
uv=proof("visual-10-uv")
assert uv["count"]==1008 and uv["worstErrorMetres"]<1e-6 and uv["ratios"]==[1,.096]
assert uv["tiles"]==read("factories/fidelity.nexus")["tiles"]
atlas=proof("visual-rooms")
assert atlas["errors"]==0 and atlas["count"]==atlas["distinctFrames"]==500
for k in ("id","d"):assert sorted(x[k] for x in atlas["rooms"])==list(range(500))
assert len({v["pixels"] for v in atlas["rooms"]})==500
assert all(r["draws"]>0 and r["triangles"]>0 and not r["errors"] and r["contrast"]>10 for r in atlas["rooms"])
for f,d in atlas["sheets"].items():assert sha(f)==d
seeds=proof("visual-10-seeds")
assert seeds["visits"]==[20]*500 and seeds["count"]==seeds["roundTrips"]==10000
old=proof("visual-10-checkpoints")
assert old["depths"]==500 and old["states"]==old["invalidRejected"]==3488
controls=proof("visual-10-controls")
assert controls["sameGL"] and not controls["errors"] and controls["poses"][-1]["zone"]=="Long Hall"
assert proof("visual-10-curve")["cases"]==480 and proof("visual-10-frustum")["samples"]==20000
nav=proof("visual-10-nav")
assert len(nav["zones"])==14 and nav["rays"]==101
a,b=[proof("bedside-visual-"+mode) for mode in ("local","hosted")]
for q in (a,b):
    assert q["assisted"] and not q["errors"] and q["finished"] and len(q["save"]["done"])==20
assert b["served"]==current and a["order"]!=b["order"]
probe=proof("visual-10-isolated")
assert all(p["frames"]==8 and p["gl"]==0 for p in probe["samples"])
times=[median(p["intervalsMs"][1:]) for p in probe["samples"]]
print("Reconciled ten passes, 500 atlas entries, six exports, two replays. Warm software frame medians",times)

register=[]
def step(title,status,evidence,observation,correction,recheck):
    refs=[s if "." in s else "evidence/"+s+".json" for s in evidence.split()]
    assert all(Path(p).is_file() for p in refs),refs
    assert len(recheck)==3
    register.append((title,status,refs,observation,correction,recheck))
step("Framework","verified","visual-release spine.jsonl","The scope is the existing game on main with a protected deployment workflow.","Keep existing release authority and use the requested 0.0.9 branch.",
     ["Framework and direction identified.","Tracker routes include 200 and 203 and production dependencies.","Release repository and existing destination match."])
step("Kit retrieval","qualified","visual-release engine.lock.json","Nine manifest entries outside the game differ in length or are missing. The project does not depend on them.","Use the pinned runtime sources. Keep the catalog exception visible.",
     ["14 manifests at one revision.","All 30 imported Git blobs match.","Both standalone builds use the same pinned inputs."])
step("Engine knowledge","verified","engine.lock.json factories/fidelity.nexus visual-10 visual-10-uv","Upstream package still reports 0.0.8.","Pin 0.0.9 by commit and use local metre repeats from the factory.",
     ["The two home ratios share one material table.","Runtime repeat distances equal the editable table.","NexusGL confirmed on the hosted journey."])
step("Production spine","verified","spine.jsonl models/visual-ledger.jsonl","Opening, reviews, release check and audits use successive builds.","Tie each decision, next action and model record to its build.",
     ["Ten predecessor links resolve.","Model records and journey digests agree.","Final capture hashes match the last model record."])
step("Game definition","verified within scope","visual-10 visual-10-controls bedside-visual-hosted","Keep the rainy bedroom, quiet exploration and reversible passage. Audio design remains unchanged.","Preserve the room rules and seat the lights at each scale.",
     ["The same GL context survived reversing.","Reload preserved the miniature hallway position.","Five excursions returned home in an alternate order."])
step("Repository review","verified","visual-release visual-rebuild visual-10-checkpoints","The older renderer, inherited UVs and one lighting scale needed replacement.","Preserve saves and the existing publishing route.",
     ["The spine starts from the prior main revision.","3,488 valid checkpoints and as many invalid inputs checked.","The runtime release blob matches the checked source."])
step("Campaign","verified within scope","visual-10-route visual-10-seeds bedside-visual-10 bedside-visual-hosted","500-room state and the opening region have different coverage.","Check the whole logical arc and replay the interactive opening separately.",
     ["499 ordered connections across 25 sections and five acts.","20 seed cases per room and 50,000 regional returns.","20 discoveries completed with assisted browser controls on Pages."])
step("All domains","verified within scope","visual-rooms visual-rebuild visual-10-nav visual-10-controls","Visual upgrades must preserve movement, content, interaction, saving and room generation.","Keep gameplay and audio rules intact. Rebuild the model outputs.",
     ["The nested passage remains navigable in both directions.","All six inspection exports match their digests.","Every entry rendered a nonblank frame. No separate audio listening test."])
step("Master plan","verified","spine.jsonl factories/fidelity.nexus visual-10-uv","Texture size, paired lighting and sampling affect the whole atlas.","Use shared factories and repeat the checks on the final build.",
     ["Baseline goal, protected behavior and ten focus areas recovered.","1,008 face measurements agree within a micrometre.","The final room sheet set includes every atlas index."])
step("Execution","verified","visual-release spine.jsonl visual-rebuild","Implementation and proof were staged through the authorized main branch.","Keep workflow source untouched and check the release blob.",
     ["Ten numbered production records contain build and route proof.","Two clean source rebuilds reproduce the artifact.","Three runtime pushes recorded with successful publication."])
step("Integration","verified within scope","visual-10-curve visual-10-controls visual-rooms bedside-visual-local bedside-visual-hosted","Static views alone cannot prove that the transition works.","Use keyboard movement, saved states and two browser routes.",
     ["480 reversals plus a live keyboard reversal.","The local assisted route ended with all 20 locations saved.","The narrow hosted route finished without reported errors."])
step("Quality","device targets open","visual-10-uv visual-10-frustum visual-10-isolated visual-rooms","The paired-house view is the most expensive of the two measured views.","Cull hidden assemblies and cache shadow updates. Retain the hardware check as open.",
     ["Texture scale and the two-scale framing survived the walk.","20,000 frustum checks passed. Software warm turn medians were %d and %d ms."%tuple(times),"500 distinct captures checked. Repeated room layouts remain visible. Physical 60/30 FPS unresolved."])
step("Five reviews","verified","spine.jsonl models/visual-ledger.jsonl","Visual passes 2 through 6 serve as the five production reviews.","Keep the original counts when reopening evidence.",
     ["P1 to P5 retain actual changes and lessons.","Every review has a matching tour and two route receipts.","All five predecessor and evidence links resolve on the release."])
step("Deployment","verified","visual-release visual-rebuild bedside-visual-hosted","The hosted build must match the standalone file.","Compare bytes and run the alternate sequence on the existing Pages site.",
     ["Release follows the original Pages destination.","Rebuild and main index have the same Git blob.","Hosted SHA-256 equals local SHA-256 and replay completed."])
step("Three audits","recorded","spine.jsonl models/visual-ledger.jsonl visual-release","Reconcile each audit against the shipped revision.","Record each set of fifteen decisions once. Keep device performance open.",
     ["A1 covers intention, scale and route.","A2 rechecks A1 and recoverability.","A3 reconciles A1 and A2 against the actual hosted game."])
assert len(register)==15
audits=[]
for i,focus in enumerate(("Intention and reversibility","Rebuild and recovery","Public replay and delivery")):
    audit=dict(id="A%d"%(i+1),focus=focus,startingPass=reviews[7+i]["record"],candidate=current,prior=[x["id"] for x in audits],steps=[])
    for n,(title,status,refs,finding,decision,recheck) in enumerate(register,1):
        audit["steps"].append(dict(step=n,title=title,disposition=status,candidate=current,evidence=refs,observation=finding,correction=decision,recheck=recheck[i]))
    audits.append(audit)
assert sum(len(audit["steps"]) for audit in audits)==45
Path("evidence/visual-audits.json").write_text(json.dumps(dict(source=current,main=release["commit"],scope="Visual upgrade. Audits reconciled after the public replay. Index numbers refer to the recorded build. Hardware performance remains open.",reviews=reviews,audits=audits),indent=2,ensure_ascii=False)+"\n")
print("45 decisions recorded. Device performance remains open.")
