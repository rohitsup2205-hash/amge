# Duplicate SKU Checker for Inventory CSV — Price and Barcode Conflicts

Check inventory records before importing a catalog. Find repeated SKUs with conflicting prices or barcodes and see every affected record, including the first one. No store password, API key or write access is needed.

## Run a check

1. Export a comma-separated CSV. Keep the header and product variant rows. Remove image-only rows and unrelated personal information.
2. Paste the CSV in the input box. The checker prefers Variant SKU over SKU. To use another key, specify its column name. Select comparison columns for custom headers.
3. Open the dataset and filter status for conflict or missing. Export JSON or CSV. When opening CSV in a spreadsheet, import SKUs as text to preserve leading zeros.

For a scheduled workflow, have your existing export automation submit fresh data to this Actor through Apify's Run Actor API using the following input. Read the returned default dataset after success. Scheduling a saved CSV alone repeats the same check.

```json
{"csv":"Variant SKU,Variant Price,Variant Barcode\n001,12,ABC\n001,15,ABC\n002,7,XYZ","compareColumns":["Variant Price","Variant Barcode"]}
```

Records 1 and 2 both have status conflict, firstRecord 1 and occurrences 2. Their compared values show prices 12 and 15. Record 3 is unique. Record numbers exclude the header and empty lines. The OUTPUT key in the default key-value store gives counts by status.

| Status | Meaning |
|---|---|
| missing | Empty SKU. Each is treated independently. |
| unique | One record for this SKU. |
| duplicate | Same SKU and matching selected values. With no comparison fields this means repeated SKU only. |
| conflict | At least one selected value differs within this SKU group. Check the conflicts field for column names. |

The compared and conflicts fields contain JSON strings with lowercase header names. Headers are case insensitive. Values are trimmed and compared as text, so 10 and 10.00 differ, as do blank and populated cells. SKU case folding is optional. Formula-like SKU values receive a protective apostrophe on output. The default comparison uses all present columns named Variant Price, Price, Variant Barcode or Barcode. Pass an empty list to check keys only.

## Price and limits

Proposed price $0.80 per 1,000 output records, one record per input row including unique and missing rows. A 250-row file costs $0.20 at this rate. Check the Store price and run limit before starting. Insufficient event budget stops the audit before output. Interrupted writes may still incur charges for saved rows.

Use authorized data only. Input and output use Apify storage. The checker sends no inventory data to third-party services and makes no catalog changes. Shared SKUs can be intentional. Review before editing.

Use up to 10,000 data rows, 2 MB UTF-8 input, 100 unique nonempty headers up to 64 characters each, 64k characters per record, eight comparison fields and 512 characters per selected cell. Maximum report size is 6 MB. Keep matching SKUs in the same batch. Separate runs cannot detect cross-file duplicates.
