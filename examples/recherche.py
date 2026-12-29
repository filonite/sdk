from filonite import Filonite

filonite = Filonite()

page = filonite.listings.search(categories=["velos"], q="gravel", priceMaxCents=50000, limit=5)

for listing in page["listings"]:
    print(f"{listing['priceCents'] / 100:g} €  {listing['title']}  {listing['url']}")
