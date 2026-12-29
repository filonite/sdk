#!/usr/bin/env bash
set -euo pipefail
PYTHON="python:3.11-slim@sha256:460ebf263e489b10d56154d7e3f4380623a3dbbb28c1c71d49a0a9766864801d"
out="$(mkdir -p "${1:?dossier de sortie}" && cd "$1" && pwd)"
[ -z "$(ls -A "$out")" ] || { echo "KO  $out n'est pas vide" >&2; exit 1; }
cd "$(dirname "$0")/.."
work="$(mktemp -d)"
mkdir "$out/js" "$out/n8n" "$out/python" "$out/contenu"
mkdir "$out/contenu/npm" "$out/contenu/n8n" "$out/contenu/wheel" "$out/contenu/sdist"

build_js() {
  tar --exclude dist --exclude node_modules --exclude test -cf - js | tar -xf - -C "$work"
  cd "$work/js"
  bun install --frozen-lockfile --ignore-scripts --silent
  bun run --silent build
  npm pack --silent --ignore-scripts --pack-destination "$out/js" >/dev/null
  tar -xzf "$out"/js/*.tgz -C "$out/contenu/npm"
}

build_n8n() {
  tar --exclude dist --exclude node_modules --exclude test -cf - n8n | tar -xf - -C "$work"
  cd "$work/n8n"
  bun install --frozen-lockfile --ignore-scripts --silent
  bun run --silent build >&2
  npm pack --silent --ignore-scripts --pack-destination "$out/n8n" >/dev/null
  tar -xzf "$out"/n8n/*.tgz -C "$out/contenu/n8n"
}

build_python() {
  mkdir "$work/python"
  COPYFILE_DISABLE=1 tar --exclude dist --exclude __pycache__ -cf - python |
    docker run --rm -i "$PYTHON" sh -euc '
      mkdir /sdk && cd /sdk && tar xf - 2>/dev/null && cd python
      (pip install -q --root-user-action=ignore --disable-pip-version-check build==1.3.0 twine==6.2.0
       python -m build >/dev/null && twine check --strict dist/*) >&2
      cd dist && tar cf - .' | tar -xf - -C "$out/python"
  unzip -q "$out"/python/*.whl -d "$out/contenu/wheel"
  tar -xzf "$out"/python/*.tar.gz -C "$out/contenu/sdist"
}

(build_js) & js=$!
(build_n8n) & n8n=$!
(build_python) & python=$!
status=0
wait "$js" || status=1
wait "$n8n" || status=1
wait "$python" || status=1
[ "$status" = 0 ] || { echo "KO  construction" >&2; exit 1; }

for kind in npm n8n wheel sdist; do
  (cd "$out/contenu/$kind" && find . -type f | sed -E 's|^\./||; s|filonite-[0-9][^/]*\.dist-info|dist-info|; s|^filonite-[0-9][^/]*/||' | LC_ALL=C sort) |
    diff "scripts/packages/$kind.txt" - || { echo "KO  $kind : fichiers inattendus" >&2; exit 1; }
done
echo "OK  archives prêtes dans $out"
