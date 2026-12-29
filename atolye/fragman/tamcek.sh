cd atolye/fragman
for j in 1 2 3; do node cek.js tam hepsi > tam$j.log 2>&1 & sleep 3; done; wait; echo bitti; cat tam?.log
