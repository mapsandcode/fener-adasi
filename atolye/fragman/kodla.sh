# ara.mkv -> 1080p (iki geçiş) ve 720p
cd atolye/fragman
O="-color_primaries bt709 -color_trc bt709 -colorspace bt709 -profile:v high -movflags +faststart"
X="aq-mode=3:aq-strength=0.95:deblock=0,0:keyint=90:colorprim=bt709:transfer=bt709:colormatrix=bt709"
# sesi çerçeve içinde hizala, AAC
ffmpeg -v error -y -i ara.mkv -vf format=yuv420p -c:v libx264 -preset slow -b:v 4700k -maxrate 11000k -bufsize 16000k -x264-params "$X" -pass 1 -passlogfile gec -an -f null /dev/null &&
ffmpeg -v error -y -i ara.mkv -vf format=yuv420p -c:v libx264 -preset slow -b:v 4700k -maxrate 11000k -bufsize 16000k -x264-params "$X" -pass 2 -passlogfile gec $O -level 4.1 -c:a aac -b:a 224k -metadata title="Fener Adası - Fragman" -metadata:s:a:0 language=tur "Fener Adası - Fragman.mp4" && ls -la "Fener Adası - Fragman.mp4" && echo kodlandi
