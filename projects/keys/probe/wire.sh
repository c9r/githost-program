#!/bin/bash
# What an intercept passes on, exactly: the Worker answers with the URL and host it was given.
H=${HOST:-www.example.com}
echo "-- authority"; openssl x509 -noout -subject -issuer -dates -ext basicConstraints,keyUsage,subjectKeyIdentifier -in /etc/cloudflare/certs/cloudflare-containers-ca.crt 2>&1
echo "-- leaf"; openssl s_client -connect $H:443 -servername $H </dev/null 2>/dev/null | openssl x509 -noout -subject -issuer -dates -ext subjectAltName,authorityKeyIdentifier,extendedKeyUsage 2>&1
echo "-- protocols"; for a in --http1.1 --http2; do curl -m 15 -sS $a -o /dev/null -w "$a -> %{http_version} %{http_code}\n" https://$H/echo; done
echo "-- host header unlike the TLS name"; curl -m 15 -sS -H 'Host: elsewhere.test' https://$H/echo
echo "-- paths as sent"; for p in '/echo/a/../b' '/echo/%2e%2e/b' '/echo//b' '/echo/%2Fb' '/echo/a%5C..%5Cb' '/echo/a;x=1/b?q=../c'; do echo "$p -> $(curl -m 15 -sS --path-as-is "https://$H$p")"; done
echo "-- same header twice"; curl -m 15 -sS -H 'X-Twice: one' -H 'X-Twice: two' https://$H/echo
echo "-- a websocket"; curl -m 15 -sS --http1.1 -m 5 -i -H 'Connection: Upgrade' -H 'Upgrade: websocket' -H 'Sec-WebSocket-Version: 13' -H 'Sec-WebSocket-Key: AAAAAAAAAAAAAAAAAAAAAA==' https://$H/echo | head -3
echo "-- a host with no intercept keeps its own certificate"; curl -m 15 -sSv https://registry.npmjs.org/ -o /dev/null 2>&1 | grep -iE 'issuer|HTTP/' | head -3
