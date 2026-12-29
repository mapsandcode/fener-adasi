# ara.mkv -> sayfadaki küçük kopya (fragman.mp4, 1080p, yaklaşık 30 MB)
cd "$(dirname "$0")"
X="aq-mode=3:aq-strength=0.95:keyint=90:colorprim=bt709:transfer=bt709:colormatrix=bt709"
O="-vf scale=1920:1080:flags=lanczos,format=yuv420p -c:v libx264 -preset slow -b:v 2350k -maxrate 5500k -bufsize 9000k"
ffmpeg -v error -y -i ara.mkv $O -x264-params "$X" -pass 1 -passlogfile gw -an -f null /dev/null &&
ffmpeg -v error -y -i ara.mkv $O -x264-params "$X" -pass 2 -passlogfile gw -color_primaries bt709 -color_trc bt709 -colorspace bt709 -profile:v high -level 4.0 -movflags +faststart -c:a aac -b:a 160k -metadata:s:a:0 language=tur ../../fragman.mp4
