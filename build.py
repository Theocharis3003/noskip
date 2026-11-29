src='src/'
core=open(src+'core.js').read().split("// ---------- Demo-Kumpels")[0]
import datetime, json
VER=datetime.datetime.now().strftime('%Y.%m.%d-%H%M')
ui="const APP_VERSION = '"+VER+"';\n"+open(src+'ui.js').read()
css=open(src+'style.css').read()
qr=open(src+'vendor/qrcode.js').read()
html=f'''<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>NOSKIP</title>
<meta name="description" content="Trainingsplan, Check-ins mit Beweisfoto und ein Level wie bei FIFA. Sieh, ob deine Freunde durchziehen.">
<meta name="theme-color" content="#000000">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="favicon.png" type="image/png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="NOSKIP">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Barlow:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
{css}
#app{{padding-top:env(safe-area-inset-top,0px)}}
</style>
</head>
<body>
<div id="app"></div><div id="sheetRoot"></div><div id="toastRoot" aria-live="polite"></div>
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.0/dist/umd/supabase.js"></script>
<script>
{qr}
</script>
<script>
{{
{core}
{ui}
}}
</script>
</body>
</html>
'''
open('index.html','w').write(html)
open('version.json','w').write(json.dumps({'v':VER}))
print(VER, len(html))
