from filonite import Filonite

filonite = Filonite()

comparison = filonite.prices.compare(
    categories=["velos"],
    q="vélo électrique",
    departments=["Rhône", "Nord", "Gironde"],
    groupBy="department",
)["comparison"]

for group in comparison["groups"]:
    price = group["price"]
    if price is None:
        print(f"{group['key']} : pas assez d'annonces ({group['sampleSize']})")
        continue
    low, high = price["p25Cents"], price["p75Cents"]
    spread = ""
    if low is not None and high is not None:
        spread = f", la moitié entre {low / 100:.0f} et {high / 100:.0f} €"
    middle = f"{price['medianCents'] / 100:.0f} € au milieu"
    print(f"{group['key']} : {middle}{spread} ({group['sampleSize']})")
if not comparison["groups"]:
    print("Pas assez d'annonces pour comparer.")
