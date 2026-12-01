#!/usr/bin/env bash
# Usage: scripts/publish-month.sh YYYY-MM /absolute/path/to/complete-export.csv verified-total
set -euo pipefail
umask 077
export TZ=America/New_York
cd "$(dirname "$0")/.."
fail() { echo "$*" >&2; exit 1; }
[[ $# == 3 && $1 =~ ^[0-9]{4}-(0[1-9]|1[0-2])$ && $2 = /* && -f $2 && $3 =~ ^[0-9]+\.[0-9]{2}$ ]] || fail 'Expected YYYY-MM, an absolute CSV path, and a verified total in dollars and cents.'
month=$1; csv=$2; expected=$3; file=src/data/numbers.json; remote=upstream-zraxaid
[[ $(git remote get-url --push "$remote") == https://github.com/Zraxaid/Summit.git && $(git branch --show-current) == main ]] || fail 'Wrong publishing destination.'
[[ -z $(git status --porcelain) ]] || fail 'Publishing checkout has unrelated or unfinished changes.'
git fetch -q "$remote" main
git merge --ff-only FETCH_HEAD >/dev/null
[[ $(git rev-parse HEAD) == $(git rev-parse FETCH_HEAD) ]] || fail 'Local commits differ from live main.'
work=$(mktemp -d "${TMPDIR:-/tmp}/summit-month.XXXXXXXX")
trap 'rm -rf "$work"' EXIT
mkdir -p "$work/scripts" "$work/private" "$work/src/data"
cp scripts/update-numbers.mjs "$work/scripts/"
cp private/numbers-full.json "$work/private/"
node "$work/scripts/update-numbers.mjs" --csv "$csv" --month "$month" >/dev/null
node --input-type=module - "$file" "$work/$file" "$month" "$expected" <<'JS'
import fs from 'node:fs'; import assert from 'node:assert/strict';
const [live, fresh, month, expected]=process.argv.slice(2);
const load=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const a=load(live), b=load(fresh), pick=b.months.find(v=>v.month===month);
const now=new Date(), last=new Date(now.getFullYear(),now.getMonth()-1,1);
assert.equal(month,`${last.getFullYear()}-${String(last.getMonth()+1).padStart(2,'0')}`,'Only the most recently closed month can be published automatically');
assert(pick && Number.isFinite(pick.submitted) && pick.submitted>0 && pick.submitted.toFixed(2)===expected,'Export and verified total differ');
const prev=new Date(last.getFullYear(),last.getMonth()-1,1);
const prior=`${prev.getFullYear()}-${String(prev.getMonth()+1).padStart(2,'0')}`;
const history=a.months.filter(v=>v.month!==month); assert.equal(history.at(-1)?.month,prior,'Missing the preceding month');
assert.deepEqual({...b,updatedOn:a.updatedOn,months:b.months.filter(v=>v.month!==month)}, {...a,months:history},'Historical months or public metadata would change');
assert.deepEqual(b.months,[...history,{month,submitted:Number(expected)}],'Unexpected public fields or month order');
if(a.months.some(v=>v.month===month)) assert.deepEqual(a.months,b.months,'Existing month differs; review rather than overwriting it');
JS
if node -e 'const a=require("./"+process.argv[1]);process.exit(a.months.some(x=>x.month===process.argv[2])?0:1)' "$file" "$month"; then echo "$month is already published with the verified total."; exit 0; fi
cp "$work/$file" "$file"
node node_modules/eslint/bin/eslint.js src tests scripts
node node_modules/typescript/bin/tsc --noEmit
npm run test:unit
npm run build:webpack
[[ -z $(git diff --cached --name-only) && $(git diff --name-only) == "$file" ]] || fail 'Unexpected checkout changes; nothing pushed.'
git add -- "$file"
git commit --only -m "Numbers: $month team submitted annual premium" -- "$file"
git push "$remote" HEAD:main
cp "$work/private/numbers-full.json" private/numbers-full.json
echo "Pushed $month team submitted AP: $expected. Verify the production homepage before reporting live."
