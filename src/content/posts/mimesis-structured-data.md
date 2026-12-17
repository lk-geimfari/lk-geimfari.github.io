---
title: "Generating Fake Data in Python with Mimesis"
topic: Python
date: 2026-12-17
description: "Build test data with Mimesis in Python, from localized profiles to a deployment dashboard where 52 records expose a pagination bug."
published: true
---

How many records do you need to test a dashboard that shows 50 deployments per page?

I’d start with 51. A thousand deployments give you 20 full pages. If the client silently drops the last partial page, you’ll never notice. Add a filter by developer and I’ll ask for one more deployment. That 52nd record will tell us whether the API applies the filter in the right place.

I’m the author of [Mimesis](https://mimesis.name/), a Python library for generating fake data. I use it to fill in the parts of a test that can vary, like names, release tags and build times. I pick the parts that can make the test fail, like who owns that last deployment.

## Getting started

The core package runs on Python 3.10+ without third-party dependencies. I tested the examples with Python 3.13 and [Mimesis 22.2.0](https://pypi.org/project/mimesis/22.2.0/).

```bash
python -m pip install mimesis==22.2.0
```

Run the Python blocks in order in a file called `fixtures.py`. Use an empty directory for the three files the export examples write. The last two sections use optional dependencies.

Let’s start with a developer profile.

```python
from mimesis import Locale, Person

person = Person(Locale.EN, seed=13)

name = person.full_name()
print(name)
print(person.email(domains=["example.org"]))
print(person.phone_number(e164=True))
```

```text
Latrina Park
groundwater1915@example.org
+13360870169
```

`Person` is a **provider**. It groups methods that generate a particular kind of data. `Locale.EN` selects the US English dataset, and the seed lets you reproduce the example.

Why does *Latrina Park* have *groundwater1915* in her email address? Each method draws its own value. For a company directory, I want the name and the email to agree.

```python
from mimesis.keys import slugify

email = f"{slugify(name)}@example.org"
assert email == "latrina-park@example.org"
```

That works until the company hires a second Latrina Park. We’ll handle uniqueness with an account ID below.

## Choosing a provider

I import `Person` for names. For an invoice, [Generic](https://mimesis.name/master/providers.html#generic-provider) gives me several providers in one object.

```python
from mimesis import Generic

fake = Generic(Locale.DE, seed=13)

print(fake.finance.company())
print(fake.address.city())
print(fake.person.full_name())
print(fake.finance.price(as_decimal=True))
```

I use `as_decimal=True` when the invoicing code expects a `Decimal`. Otherwise I might end up testing float conversion by accident.

| Use case | Provider methods |
| --- | --- |
| A package registry | `fake.development.version()`<br>`fake.development.software_license()` |
| A bookstore’s import tool | `fake.code.isbn()` |
| An airport autocomplete field | `fake.address.iata_code()` |
| An inventory of workstations | `fake.hardware.cpu()`<br>`fake.hardware.resolution()` |
| A file browser | `fake.file.file_name()`<br>`fake.file.size()` |
| An HTTP access log | `fake.internet.user_agent()`<br>`fake.internet.http_method()` |

Some methods accept an enum to narrow the results. For instance, I can ask for an image filename or an address from a block reserved for documentation.

```python
from mimesis import FileType, IPv4Purpose

print(fake.file.file_name(FileType.IMAGE))
print(fake.internet.special_ip_v4(IPv4Purpose.TEST_NET_1))
```

A generated filename is just a string. An upload form that checks image dimensions still needs a real image.

The [API reference](https://mimesis.name/master/api.html) lists the available methods and their parameters.

## Locales and regional data

A form that stores postal codes as integers might get through a demo with US addresses. Try a few of the 48 locales and the problem becomes obvious.

```python
from mimesis import Address

for locale in (Locale.EN, Locale.EN_GB, Locale.NL, Locale.JA):
    address = Address(locale, seed=13)
    print(locale.value, address.default_country(), address.postal_code())
```

```text
en United States 26681
en-gb United Kingdom GR6W 1FD
nl Nederland 1266 WE
ja 日本 266-8121
```

`default_country()` returns the country associated with the locale. `country()` picks one from a localized list. A German speaker is quite capable of talking about Canada.

If I need to switch languages for a single call, I can temporarily [override the locale](https://mimesis.name/master/locales.html#overriding-locale) on a provider.

```python
with fake.person.override_locale(Locale.JA):
    print(fake.person.full_name())

print(fake.person.get_current_locale())  # de
```

Only `fake.person` changes inside that block. The other providers keep their own settings. For an entire Japanese customer profile, I’d create a separate `Generic(Locale.JA)`.

Independently generated streets, cities and postcodes may form an impossible address. For shipping tests, I start with known delivery zones and generate the recipient details.

## Reproducing a failure

Pass a [seed](https://mimesis.name/master/random_and_seed.html) to the provider and use `reseed()` to replay the sequence that triggered a failure.

```python
person = Person(Locale.EN, seed=42)
names = [person.full_name() for _ in range(3)]

person.reseed(42)
assert names == [person.full_name() for _ in range(3)]
```

The order of calls matters. Add `person.username()` inside the loop and the next name may change. I use separate instances for customer profiles and activity so changing one sequence won’t affect the other.

A seed won’t freeze the clock. For a repeatable test, I fix the start time and generate the duration.

```python
from datetime import datetime, timezone

from mimesis import Datetime, DurationUnit

clock = Datetime(seed=13)
print(clock.past_datetime(days=7))

start = datetime(2026, 1, 1, tzinfo=timezone.utc)
elapsed = clock.duration(5, 45, DurationUnit.SECONDS)
finish = start + elapsed
assert finish > start
```

If I find a particular input that breaks something, I’ll keep that input in a regression test. It’s much easier to understand why a test contains `"O'Neil"` than why it contains `seed=7381`.

## Randomness, uniqueness and deliberately boring data

Two people can share a name, but my database has a unique constraint on email. `person.email(unique=True)` raises `ValueError` on a seeded provider. I can keep the seed and guarantee distinct addresses by including the primary key.

```python
def account(pk, person):
    name = person.full_name()
    return {
        "id": pk,
        "name": name,
        "email": f"{slugify(name)}-{pk}@example.org",
    }


people = Person(Locale.EN, seed=13)
accounts = [account(pk, people) for pk in range(1, 101)]
assert len({a["email"] for a in accounts}) == 100
```

To test duplicate email handling, I can copy an address onto a row with a different primary key. Reusing the whole row could trip the primary key constraint first.

For a demo workspace, I use `Random` to weight the subscription plans.

```python
from mimesis.random import Random

rng = Random(13)
plans = {"free": 0.8, "pro": 0.18, "team": 0.02}
sample = [rng.weighted_choice(plans) for _ in range(50)]
```

A two percent chance per account leaves roughly a 36% chance that a batch of fifty contains no team accounts at all. For a demo, I can live with that. For a test of the team billing page, the first account gets the team plan.

## Teaching Mimesis about your application

### Changing a dataset

For an engineering directory, I only need a handful of job titles.

```python
staff = Person(Locale.EN, seed=13)
staff.update_dataset({
    "occupation": ["Backend engineer", "Designer", "Technical writer"]
})
print(staff.occupation())
```

`update_dataset()` replaces the top-level entries you supply. Names still come from the English dataset. This is handy when a form only accepts values from a fixed dropdown.

### Writing a provider

In a package registry, the release tag and source archive must share a version.

```python
from mimesis import BaseProvider


class Package(BaseProvider):
    class Meta:
        name = "package"

    def version(self):
        major = self.random.randint(1, 4)
        minor = self.random.randint(0, 20)
        patch = self.random.randint(0, 9)
        return f"{major}.{minor}.{patch}"

    def archive(self, name, version):
        return f"{name}-{version}.tar.gz"


registry = Generic(seed=13)
registry.add_provider(Package)
version = registry.package.version()
print(f"v{version}", registry.package.archive("widget", version))
```

I used a custom version generator because this particular registry only accepts three numeric components. For general software versions, `Development.version()` already exists.

`Meta.name` controls how I access the provider through `Generic`. Using `self.random` lets the provider participate in seeding. For a provider that needs its own locale-specific datasets, have a look at [BaseDataProvider](https://mimesis.name/master/providers.html#custom-providers).

### Registering a field handler

A [Field](https://mimesis.name/master/schema.html) lets you select a generator by name. This is especially handy when a fixture definition comes from configuration.

```python
from mimesis import Field

field = Field(Locale.EN, seed=13)
print(field("person.full_name"))
print(field("person.email", domains=["example.org"]))
```

Here’s a new field for a queue monitoring dashboard. Most jobs start in a couple of seconds. Occasionally one waits several minutes for a runner.

```python
def queue_delay(random, *, slow_rate=0.02):
    if random.random() < slow_rate:
        return random.randint(60_000, 300_000)
    return random.randint(10, 2_000)


field.register_handler("queue_delay_ms", queue_delay)
print(field("queue_delay_ms"))
assert field("queue_delay_ms", slow_rate=1.0) >= 60_000
```

Mimesis supplies the random instance as the first argument to a [custom handler](https://mimesis.name/master/schema.html#custom-field-handlers). The remaining arguments are mine. I can use the default distribution for a demo and force the slow path in a test.

## Transforming values with key functions

A [key function](https://mimesis.name/master/schema.html#key-functions-and-transformations) transforms a generated value before `Field` returns it. Here’s how I turn a Russian name into a profile URL.

```python
from mimesis.keys import pipe, prefix, romanize

profile_path = pipe(romanize(Locale.RU), slugify, prefix("/people/"))
russian = Field(Locale.RU, seed=13)

print(russian("person.full_name", key=profile_path))
# /people/dolores-petsukh
```

`pipe` applies the functions from left to right. Here I transliterate a Russian name, turn the result into a slug and add a URL prefix. You can also use regular Python callables such as `str.lower`.

To display the name alongside its URL, generate it **once** and reuse it.

```python
name = russian("person.full_name")
profile = {"name": name, "path": profile_path(name)}
```

On a release dashboard, some builds have no version tag.

```python
from mimesis.keys import maybe

tag = pipe(prefix("v"), maybe(None, probability=0.2))
print(field("development.version", key=tag))
```

Apply `prefix` while the value is still a string. Then `maybe` replaces it with `None` 20% of the time. JSON will contain `null`. To omit the key entirely, we need the whole dictionary.

## Schema for an API fixture

Back to the dashboard. Each deployment needs an author, a nullable release tag and two timestamps. I generate a duration and calculate the finish time. Drawing both timestamps independently could make a deployment finish before it started.

```python
import json
from datetime import timedelta

from mimesis import Schema


def add_timing(item, ctx):
    start = ctx.custom["first_start"] + timedelta(minutes=ctx.index)
    end = start + timedelta(seconds=item["duration_s"])
    return {
        **item,
        "id": ctx.iteration,
        "started_at": start.isoformat(),
        "finished_at": end.isoformat(),
    }


def deployments(count, seed=13):
    field = Field(seed=seed)
    return (
        Schema(
            lambda: {
                "author": {"name": field("person.full_name")},
                "tag": field("development.version", key=tag),
                "duration_s": field("integer_number", start=5, end=45),
            },
            iterations=count,
        )
        .with_context(first_start=datetime(2026, 1, 1, tzinfo=timezone.utc))
        .map(add_timing)
    )


rows = deployments(51).create()
assert [row["id"] for row in rows[50:]] == [51]
print(json.dumps(rows[50:], indent=2))
```

Here’s the entire second page, assuming we sort by ascending ID and return 50 records per page.

```json
[
  {
    "author": {"name": "Jermaine Santos"},
    "tag": "v82.21.30",
    "duration_s": 16,
    "id": 51,
    "started_at": "2026-01-01T00:50:00+00:00",
    "finished_at": "2026-01-01T00:50:16+00:00"
  }
]
```

The function passed to [Schema](https://mimesis.name/master/schema.html#defining-schemas) builds a fresh dictionary for each record. If I’d called `field("person.full_name")` outside the lambda, the same person would have deployed all 51 builds. That’s a perfectly reasonable fixture for some of my projects.

[Mappers](https://mimesis.name/master/schema.html#transforming-items-with-map-and-schemacontext) receive the complete record and, optionally, the context of the current run.

- `ctx.index` starts at zero, so the first deployment starts exactly at midnight.
- `ctx.iteration` starts at one, which is convenient for IDs.
- `ctx.custom` holds the values I supplied through `with_context()`.

I’d use a one-argument mapper for the API that omits an empty tag. Mappers run in registration order, so I can keep the timing logic as it is.

```python
def omit_empty_tag(item):
    if item["tag"] is None:
        del item["tag"]
    return item


sparse = deployments(51).map(omit_empty_tag).create()
assert all("tag" not in row or row["tag"] is not None for row in sparse)
```

The timestamps are distinct and increase with the ID. If the dashboard shows the newest deployment first, page two should contain only ID `1`.

## SchemaBuilder for shared records

A nested author works for displaying a name. To filter by developer, I need a stable user ID that several deployments can share. Each deployment also points to a service and owns a pair of checks.

`SchemaBuilder` lets me describe those relationships once, then choose how many users, services and deployments to generate for each test.

```python
from mimesis import SchemaBuilder


def workspace(*, developers=5, services=3, builds=30, seed=13):
    sb = SchemaBuilder(seed=seed)

    users = sb.schema("users", {
        "id": sb.f("increment", accumulator="user"),
        "name": sb.f("person.full_name"),
    })
    apps = sb.schema("services", {
        "id": sb.f("increment", accumulator="service"),
        "slug": sb.f(
            "increment", accumulator="slug",
            key=pipe("{:03d}".format, prefix("service-")),
        ),
    })
    checks = sb.schema("checks", {
        "id": sb.f("increment", accumulator="check"),
        "status": sb.weighted_choice(
            ["passed", "failed", "skipped"], [0.85, 0.1, 0.05]
        ),
    })
    sb.schema("deployments", {
        "id": sb.f("increment", accumulator="deployment"),
        "author_id": sb.ref(users).id,
        "service": sb.ref(apps),
        "tag": sb.f("development.version", key=tag),
        "checks": checks(count=2),
    })

    return sb.create(deployments=builds, services=services, users=developers)


data = workspace()
print(json.dumps(data["deployments"][0], indent=2))
```

Here’s the first deployment.

```json
{
  "id": 1,
  "author_id": 3,
  "service": {"id": 2, "slug": "service-002"},
  "tag": "v25.68.68",
  "checks": [
    {"id": 1, "status": "passed"},
    {"id": 2, "status": "passed"}
  ]
}
```

`Field` generates a value immediately. `sb.f()` describes a field for the builder to evaluate later. Named accumulators keep the ID sequences independent.

**`sb.ref(users).id`** stores the author’s ID as a foreign key. The builder generates users first, even though I listed deployments first in `create()`.

**`sb.ref(apps)`** embeds the whole service. Fetching `sb.ref(apps).id` and `sb.ref(apps).slug` separately can give you the ID of one service and the slug of another.

**`checks(count=2)`** creates two checks per deployment. Each check belongs to one build, so there’s no shared pool of checks in `create()`.

### A test that catches the wrong order of operations

Here’s where [relational data](https://mimesis.name/master/relational.html) earns its keep. The dashboard lists deployments by descending ID. Alice owns the first 51 deployments. Bob owns the newest one, ID 52.

```python
team = workspace(developers=2, builds=52)
alice, bob = team["users"]
alice["name"], bob["name"] = "Alice", "Bob"

for build in team["deployments"]:
    owner = bob if build["id"] == 52 else alice
    build["author_id"] = owner["id"]

newest = sorted(team["deployments"], key=lambda d: d["id"], reverse=True)


def by_alice(builds):
    return [b["id"] for b in builds if b["author_id"] == alice["id"]]


assert by_alice(newest)[50:100] == [1]
assert by_alice(newest[50:100]) == [2, 1]
```

The first assertion filters before taking page two. The second takes page two first. Bob occupies a slot on page one, pushing Alice’s deployment #2 onto page two. If every deployment belonged to Alice, both implementations would pass the test.

In an API test I’d load these records, request Alice’s second page and assert that the response contains exactly `[1]`. The builder handles the service references, tags and checks. I only override the two names and the ownership pattern the test depends on.

### Services with no deployments

For the empty state, I need a service with no deployments. I can guarantee that by creating more services than builds.

```python
small = workspace(services=10, builds=3)
used = {d["service"]["id"] for d in small["deployments"]}
idle = {s["id"] for s in small["services"]} - used
assert len(idle) >= 7
```

With ten services and three builds, at least seven services have no history, regardless of the seed.

## Loading a database and exporting files

I can reuse the 100 accounts from the uniqueness example to seed SQLite.

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("""
    CREATE TABLE accounts (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE
    )
""")

with db:
    db.executemany(
        "INSERT INTO accounts VALUES (:id, :name, :email)",
        accounts,
    )

assert db.execute("SELECT COUNT(*) FROM accounts").fetchone() == (100,)

duplicate = {**accounts[0], "id": 101}
try:
    with db:
        db.execute(
            "INSERT INTO accounts VALUES (:id, :name, :email)",
            duplicate,
        )
except sqlite3.IntegrityError as exc:
    assert "accounts.email" in str(exc)
else:
    raise AssertionError("SQLite accepted a duplicate email")
finally:
    db.close()
```

For larger imports, pass a generator expression to `executemany()` to avoid holding all the rows in memory.

For small files, `Schema` has [export methods](https://mimesis.name/master/schema.html#exporting-data). A nested response fits nicely in JSON. For CSV, I prefer to flatten the author into a column first.

```python
def flatten(row):
    author = row.pop("author")
    return {**row, "author_name": author["name"]}


deployments(51).to_json(file_path="deployments.json")
deployments(51).map(flatten).to_csv(file_path="deployments.csv")
```

For a large import job I usually want one JSON object per line. [Iterating over the schema](https://mimesis.name/master/schema.html#performance-optimization) lets me write each record as it arrives.

```python
with open("deployments.jsonl", "w", encoding="utf-8") as out:
    for row in deployments(10_000):
        out.write(json.dumps(row, ensure_ascii=False) + "\n")
```

To test error reporting, truncate the last line of a copy and check that the importer identifies the broken record.

## Generating data for pandas and Polars

If the input to my analysis is a table, I can generate it by column. [Fieldset](https://mimesis.name/master/schema.html#generating-a-set-of-values) accepts the same kinds of field names as `Field`, but returns several values per call.

```python
from mimesis import Fieldset

column = Fieldset(Locale.EN, seed=13, i=1_000)
metrics = {
    "runner": column("choice", items=["linux", "macos", "windows"]),
    "seconds": column("integer_number", start=10, end=600),
}
```

The same dictionary works with either library. Install whichever one you use with `python -m pip install pandas` or `python -m pip install polars`.

```python
import pandas as pd

df = pd.DataFrame(metrics)
print(df.groupby("runner")["seconds"].median())
```

```python
import polars as pl

df = pl.DataFrame(metrics)
print(df.group_by("runner").agg(pl.col("seconds").median()))
```

Both libraries gave me the same medians. This is a useful check when porting a report from pandas to Polars. Any speed advantage for Linux is purely imaginary. I drew all three runners’ times from the same distribution.

If a column depends on another column, I’ll usually derive it in the DataFrame or generate complete rows with `Schema` first.

## Using Mimesis with factory_boy

The [factory_boy integration](https://mimesis.name/master/factory_plugin.html) lets you use Mimesis fields in existing model factories.

```bash
python -m pip install "mimesis[factory]==22.2.0"
```

```python
from dataclasses import dataclass

import factory
from mimesis.plugins.factory import FactoryField


@dataclass
class Member:
    name: str
    email: str
    is_admin: bool = False


class MemberFactory(factory.Factory):
    class Meta:
        model = Member

    name = FactoryField("person.full_name", locale=Locale.FR)
    email = factory.Sequence(lambda i: f"member-{i}@example.org")


admin = MemberFactory.build(is_admin=True)
assert admin.is_admin
```

Mimesis supplies the French name, the factory assigns a distinct email and the test decides who gets admin access.

That’s the same choice we made with Bob’s deployment. Any release tag will do. Give all 52 deployments to Alice, though, and the bug disappears from our test.
