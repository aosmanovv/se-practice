import argparse
import json
import sys

from expenses import ledger, storage


def print_expenses(expenses, fmt):
    if fmt == "table":
        print(f"{'ID':>3}  {'DATE':10}  {'AMOUNT':>10}  {'CATEGORY':12}  NOTE")
        for e in expenses:
            print(f"{e['id']:>3}  {e['date']:10}  {e['amount']:>10.2f}  {e['category']:12}  {e['note']}")
        print(f"Total: {ledger.total(expenses):.2f}")
    elif fmt == "csv":
        print("id,date,amount,category,note")
        for e in expenses:
            print(f"{e['id']},{e['date']},{e['amount']:.2f},{e['category']},{e['note']}")
    elif fmt == "json":
        print(json.dumps(expenses, indent=2))
    else:
        print("Unknown format: " + fmt)


def print_summary(expenses, fmt):
    sums = ledger.by_category(expenses)
    if fmt == "table":
        for category, amount in sorted(sums.items()):
            print(f"{category:12}  {amount:>10.2f}")
        print(f"{'TOTAL':12}  {ledger.total(expenses):>10.2f}")
    elif fmt == "csv":
        print("category,amount")
        for category, amount in sorted(sums.items()):
            print(f"{category},{amount:.2f}")
    elif fmt == "json":
        print(json.dumps(sums, indent=2))
    else:
        print("Unknown format: " + fmt)


def main(argv=None):
    parser = argparse.ArgumentParser(prog="ledger", description="Pocket Ledger: track your expenses")
    sub = parser.add_subparsers(dest="command")

    add = sub.add_parser("add", help="add an expense")
    add.add_argument("amount")
    add.add_argument("category")
    add.add_argument("--note", default="")
    add.add_argument("--date", default=None, help="YYYY-MM-DD, default today")

    lst = sub.add_parser("list", help="list expenses")
    lst.add_argument("--month", help="YYYY-MM")
    lst.add_argument("--format", default="table")

    summ = sub.add_parser("summary", help="totals by category")
    summ.add_argument("--month", help="YYYY-MM")
    summ.add_argument("--format", default="table")

    rm = sub.add_parser("remove", help="remove an expense by id")
    rm.add_argument("id", type=int)

    args = parser.parse_args(argv)
    expenses = storage.load_expenses()

    if args.command == "add":
        try:
            expense = ledger.make_expense(expenses, args.amount, args.category, args.note, args.date)
        except ValueError as error:
            parser.error(str(error))
        expenses.append(expense)
        storage.save_expenses(expenses)
        print(f"Added #{expense['id']}: {expense['amount']:.2f} {expense['category']}")
    elif args.command == "list":
        if args.month:
            expenses = ledger.in_month(expenses, args.month)
        print_expenses(expenses, args.format)
    elif args.command == "summary":
        if args.month:
            expenses = ledger.in_month(expenses, args.month)
        print_summary(expenses, args.format)
    elif args.command == "remove":
        if not any(e["id"] == args.id for e in expenses):
            print(f"No expense #{args.id}: nothing removed", file=sys.stderr)
            sys.exit(1)
        storage.save_expenses(ledger.remove(expenses, args.id))
        print(f"Removed #{args.id}")
    else:
        parser.print_help()
