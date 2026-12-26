# Builds scorer/lexicon.json for the 32 parent lines. First variant of every word = the one synthesised.
import json
ROOT = "/tmp/claude-0/s/693879099353/scratchpad/scorer"
INV = set(json.load(open("/tmp/claude-0/s/693879099353/scratchpad/scorer-build/phones_inventory.json", encoding="utf-8")))

G = ["ɟ", "ɛ", "r", "ɛ"]                # Gyere
A = [["ɑ"]]                              # a (article)
ITT = [["i", "tː"], ["i", "t"]]          # Itt
FEL = [["f", "ɛ", "l"]]                  # fel
VEDD = [["v", "ɛ", "tː"], ["v", "ɛ", "dː"], ["v", "ɛ", "d"]]   # vedd before fel (assimilated first)
HOL = [["h", "o", "l"]]
ZOKNI = [["z", "o", "k", "n", "i"]]

def w(text, *variants):
    return {"text": text, "variants": [list(v) for v in variants]}

LINES = [
 ("bath-in", "come", "Gyere a kádba!", [w("Gyere", G), w("a", *A), w("kádba", ["k","aː","d","b","ɑ"])]),
 ("bath-in", "warm", "Jó meleg a víz!", [w("Jó", ["j","oː"]), w("meleg", ["m","ɛ","l","ɛ","ɡ"]), w("a", *A), w("víz", ["v","iː","z"], ["v","iː","s"])]),
 ("bath-in", "duck", "Itt a kacsa!", [w("Itt", *ITT), w("a", *A), w("kacsa", ["k","ɑ","tʃ","ɑ"])]),
 ("bath-in", "eyes", "Csukd be a szemed!", [w("Csukd", ["tʃ","u","ɡ","d"], ["tʃ","u","k","d"]), w("be", ["b","ɛ"]), w("a", *A), w("szemed", ["s","ɛ","m","ɛ","d"])]),
 ("dress-up", "come", "Gyere, öltözz fel!", [w("Gyere", G), w("öltözz", ["ø","l","t","ø","sː"], ["ø","l","t","ø","zː"], ["ø","l","t","ø","z"]), w("fel", *FEL)]),
 ("dress-up", "where", "Hol a zokni?", [w("Hol", *HOL), w("a", *A), w("zokni", *ZOKNI)]),
 ("dress-up", "found", "Itt a zokni!", [w("Itt", *ITT), w("a", *A), w("zokni", *ZOKNI)]),
 ("dress-up", "trousers", "Vedd fel a nadrágod!", [w("Vedd", *VEDD), w("fel", *FEL), w("a", *A), w("nadrágod", ["n","ɑ","d","r","aː","ɡ","o","d"])]),
 ("out-door", "hurry", "Gyere, elkésünk!", [w("Gyere", G), w("elkésünk", ["ɛ","l","k","eː","ʃ","y","n","k"])]),
 ("out-door", "shoes", "Vedd fel a cipőd!", [w("Vedd", *VEDD), w("fel", *FEL), w("a", *A), w("cipőd", ["ts","i","p","øː","d"])]),
 ("out-door", "coat", "Itt a kabátod!", [w("Itt", *ITT), w("a", *A), w("kabátod", ["k","ɑ","b","aː","t","o","d"])]),
 ("out-door", "bag", "Itt a táskád!", [w("Itt", *ITT), w("a", *A), w("táskád", ["t","aː","ʃ","k","aː","d"])]),
 ("park-home", "come", "Gyere, menjünk haza!", [w("Gyere", G), w("menjünk", ["m","ɛ","ɲ","y","n","k"]), w("haza", ["h","ɑ","z","ɑ"])]),
 ("park-home", "last", "Még egyszer, aztán megyünk!", [w("Még", ["m","eː","ɡ"]), w("egyszer", ["ɛ","ɟ","s","ɛ","r"], ["ɛ","ɟː","s","ɛ","r"]), w("aztán", ["ɑ","s","t","aː","n"], ["ɑ","z","t","aː","n"]), w("megyünk", ["m","ɛ","ɟ","y","n","k"])]),
 ("park-home", "ball", "Itt a labda!", [w("Itt", *ITT), w("a", *A), w("labda", ["l","ɑ","b","d","ɑ"])]),
 ("park-home", "hand", "Fogd meg a kezem!", [w("Fogd", ["f","o","ɡ","d"], ["f","o","ɡ"]), w("meg", ["m","ɛ","ɡ"]), w("a", *A), w("kezem", ["k","ɛ","z","ɛ","m"])]),
 ("homework", "sit", "Gyere, ülj ide!", [w("Gyere", G), w("ülj", ["y","l","j"], ["y","j"]), w("ide", ["i","d","ɛ"])]),
 ("homework", "where", "Hol a ceruzád?", [w("Hol", *HOL), w("a", *A), w("ceruzád", ["ts","ɛ","r","u","z","aː","d"])]),
 ("homework", "found", "Itt a ceruzád!", [w("Itt", *ITT), w("a", *A), w("ceruzád", ["ts","ɛ","r","u","z","aː","d"])]),
 ("homework", "cat", "De szép cica!", [w("De", ["d","ɛ"]), w("szép", ["s","eː","p"]), w("cica", ["ts","i","ts","ɑ"])]),
 ("dinner", "come", "Gyere enni!", [w("Gyere", G), w("enni", ["ɛ","nː","i"], ["ɛ","n","i"])]),
 ("dinner", "soup", "Itt a leves!", [w("Itt", *ITT), w("a", *A), w("leves", ["l","ɛ","v","ɛ","ʃ"])]),
 ("dinner", "taste", "Kóstold meg!", [w("Kóstold", ["k","oː","ʃ","t","o","l","d"]), w("meg", ["m","ɛ","ɡ"])]),
 ("dinner", "more", "Egyél még!", [w("Egyél", ["ɛ","ɟ","eː","l"]), w("még", ["m","eː","ɡ"])]),
 ("hide-seek", "where", "Hol vagy?", [w("Hol", *HOL), w("vagy", ["v","ɑ","ɟ"], ["v","ɑ","j"])]),
 ("hide-seek", "see", "Látom a lábad!", [w("Látom", ["l","aː","t","o","m"]), w("a", *A), w("lábad", ["l","aː","b","ɑ","d"])]),
 ("hide-seek", "found", "Megvagy! Itt vagy!", [w("Megvagy", ["m","ɛ","ɡ","v","ɑ","ɟ"], ["m","ɛ","ɡ","v","ɑ","j"]), w("Itt", *ITT), w("vagy", ["v","ɑ","ɟ"], ["v","ɑ","j"])]),
 ("hide-seek", "hide", "Most én bújok el!", [w("Most", ["m","o","ʃ","t"], ["m","o","ʃ"]), w("én", ["eː","n"]), w("bújok", ["b","uː","j","o","k"]), w("el", ["ɛ","l"])]),
 ("bed-in", "come", "Gyere az ágyba!", [w("Gyere", G), w("az", ["ɑ","z"]), w("ágyba", ["aː","ɟ","b","ɑ"])]),
 ("bed-in", "teddy", "Itt a maci!", [w("Itt", *ITT), w("a", *A), w("maci", ["m","ɑ","ts","i"])]),
 ("bed-in", "tuck", "Takarózz be!", [w("Takarózz", ["t","ɑ","k","ɑ","r","oː","zː"], ["t","ɑ","k","ɑ","r","oː","z"]), w("be", ["b","ɛ"])]),
 ("bed-in", "night", "Jó éjt!", [w("Jó", ["j","oː"]), w("éjt", ["eː","j","t"])]),
]

out = []
for scene, id_, hu, words in LINES:
    for x in words:
        for v in x["variants"]:
            bad = [p for p in v if p not in INV]
            assert not bad, (scene, id_, x["text"], bad)
    out.append({"scene": scene, "id": id_, "hu": hu, "words": words})
assert len(out) == 32, len(out)
json.dump(out, open(ROOT + "/lexicon.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("wrote", len(out), "entries;", sum(len(x["words"]) for x in out), "words")
