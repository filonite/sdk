#!/usr/bin/env bash
set -euo pipefail
PYTHON="python:3.11-slim@sha256:460ebf263e489b10d56154d7e3f4380623a3dbbb28c1c71d49a0a9766864801d"
cd "$(dirname "$0")/.."

in_python() {
  COPYFILE_DISABLE=1 tar --exclude dist --exclude __pycache__ -cf - python cases examples |
    docker run --rm -i "$PYTHON" sh -euc "mkdir /sdk && cd /sdk && tar xf - 2>/dev/null && cd python && $1"
}
tools='pip install -q --root-user-action=ignore --disable-pip-version-check mypy==1.18.2 ruff==0.14.3'
ruff='--line-length 100 --exclude src/filonite/types.py --exclude src/filonite/_routes.py'

if [ "${1:-}" = "--fix" ]; then
  in_python "($tools && ruff check -q --fix --select I $ruff src tests && ruff format -q $ruff src tests) >&2 && tar cf - src tests" |
    tar -xf - -C python
  exit
fi

blocks='import pathlib, re
found = re.findall(r"^```python\n(.*?)^```$", pathlib.Path("README.md").read_text(), re.M | re.S)
assert len(found) > 5
pathlib.Path("/blocks").mkdir()
for index, code in enumerate(found):
    pathlib.Path(f"/blocks/block_{index}.py").write_text(code)'

in_python 'PYTHONPATH=src python -W error -m unittest discover -s tests' & tests=$!
in_python "$tools && mypy src tests && MYPYPATH=src mypy ../examples/*.py && python -c '$blocks' && MYPYPATH=src mypy --strict /blocks/*.py && ruff check $ruff --select E,F,I,B src tests ../examples && ruff format --check $ruff src tests ../examples" & quality=$!
status=0
wait "$tests" || status=1
wait "$quality" || status=1
exit "$status"
