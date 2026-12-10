"""Start the inventory with the current public IPv4 assigned to this EC2."""

import ipaddress
import os
import sys
from urllib.request import ProxyHandler, Request, build_opener


METADATA_URL = "http://169.254.169.254/latest"


def public_ipv4():
    metadata = build_opener(ProxyHandler({}))
    request = Request(
        f"{METADATA_URL}/api/token",
        headers={"X-aws-ec2-metadata-token-ttl-seconds": "60"},
        method="PUT",
    )
    with metadata.open(request, timeout=3) as response:
        token = response.read(4096).decode("ascii")
    request = Request(
        f"{METADATA_URL}/meta-data/public-ipv4",
        headers={"X-aws-ec2-metadata-token": token},
    )
    with metadata.open(request, timeout=3) as response:
        return str(ipaddress.IPv4Address(response.read(64).decode("ascii").strip()))


if __name__ == "__main__":
    address = public_ipv4()
    os.environ["CASO_HOSTS"] = f"{address},127.0.0.1,localhost"
    print(f"IPv4 pública detectada por IMDSv2: {address}", flush=True)
    os.execv(sys.argv[1], sys.argv[1:])
