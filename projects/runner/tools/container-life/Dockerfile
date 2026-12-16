# What a container lives through, as it sees it (probe.sh). IMAGE_VERSION is changed to make a new image.
FROM alpine:3.23
RUN apk add --no-cache curl
ENV IMAGE_VERSION=1
COPY probe.sh /probe.sh
ENTRYPOINT ["/bin/sh", "/probe.sh"]
