import argparse, json, sys
from .client import TraceLaneClient, TraceLaneError
from . import __version__

def main():
    p = argparse.ArgumentParser(prog="tracelane")
    p.add_argument("--version", action="version", version=__version__)
    p.add_argument("--api-key"); p.add_argument("--base-url")
    sub = p.add_subparsers(dest="cmd")
    sub.add_parser("health"); sub.add_parser("pricing")
    c = sub.add_parser("run-create"); c.add_argument("--name")
    s = sub.add_parser("span-start"); s.add_argument("--run", required=True); s.add_argument("--name", required=True); s.add_argument("--kind", default="custom")
    e = sub.add_parser("span-end"); e.add_argument("--run", required=True); e.add_argument("--span", required=True); e.add_argument("--status", default="ok")
    d = sub.add_parser("run-complete"); d.add_argument("--run", required=True)
    g = sub.add_parser("run-get"); g.add_argument("--run", required=True)
    sub.add_parser("runs-list")
    args = p.parse_args()
    if not args.cmd:
        p.print_help(); sys.exit(1)
    cl = TraceLaneClient(api_key=args.api_key, base_url=args.base_url)
    try:
        if args.cmd == "health": out = cl.health()
        elif args.cmd == "pricing": out = cl.pricing()
        elif args.cmd == "run-create": out = cl.create_run(name=args.name)
        elif args.cmd == "span-start": out = cl.start_span(args.run, args.name, kind=args.kind)
        elif args.cmd == "span-end": out = cl.end_span(args.run, args.span, status=args.status)
        elif args.cmd == "run-complete": out = cl.complete_run(args.run)
        elif args.cmd == "run-get": out = cl.get_run(args.run)
        else: out = cl.list_runs()
        print(json.dumps(out, indent=2))
    except TraceLaneError as err:
        print(f"Error: {err}", file=sys.stderr); sys.exit(1)

if __name__ == "__main__":
    main()
