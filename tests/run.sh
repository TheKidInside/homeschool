# All checks, side by side. sh tests/run.sh [live url]
cd "$(dirname "$0")/.."; PY=${PY:-py -3}; t=$(mktemp -d); node tests/unit.mjs || exit 1
for p in ipad phone states record copies update sizes safari; do ( $PY tests/browser.py $p $1 > $t/$p 2>&1; echo $? > $t/$p.code ) & done; wait
cat $t/ipad $t/phone $t/states $t/record $t/copies $t/update $t/sizes $t/safari | grep -v '^  ok'; ! grep -qv '^0' $t/*.code -h
