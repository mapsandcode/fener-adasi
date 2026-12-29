#!/bin/sh
cd "$(dirname "$0")" && python3 build_cat.py 2>&1 | grep -v "lugin\|^$\|Unable" && python3 rig.py 2>&1 | grep -i "ağırlıksız\|error" ; python3 attrs.py && cp pamuk.json ../../modeller/
