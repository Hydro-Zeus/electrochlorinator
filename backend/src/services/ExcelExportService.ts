import ExcelJS from "exceljs";
import { Response } from "express";

interface ColumnDef {
  header: string;
  key: string;
  width?: number;
}

class ExcelExportService {
  private workbook: ExcelJS.Workbook;
  private worksheet: ExcelJS.Worksheet;
  private fileName: string;

  constructor(
    sheetName = "Sheet1",
    fileName = "export.xlsx",
  ) {
    this.workbook = new ExcelJS.Workbook();
    this.worksheet = this.workbook.addWorksheet(sheetName);
    this.fileName = fileName;
  }

  /**
   * Setup worksheet columns.
   * @param columns - Array of column definitions
   */
  prepareSheetColumns(columns: ColumnDef[]): void {
    this.worksheet.columns = columns;
  }

  /**
   * Add rows of data to worksheet.
   * @param rows - Array of objects matching column keys
   */
  addRows(rows: Record<string, any>[]): void {
    this.worksheet.addRows(rows);
  }

  /**
   * Merge cells in the worksheet.
   * @param ranges Array of cell range strings to merge, e.g. ["A1:V5", "A6:V6"]
   */
  mergeCells(ranges: string[]): void {
    for (const range of ranges) {
      this.worksheet.mergeCells(range);
    }
  }

  /**
   * Style and set the value of a specific cell
   * @param cellAddress - Excel cell address like 'A1'
   * @param value - The value to set in the cell
   * @param options - Styling options for font, alignment, fill
   */
  prepeareCellData(
    cellAddress: string,
    value: string,
  ): void {
    const cell = this.worksheet.getCell(cellAddress);
    cell.value = value;

    cell.font = { bold: true };

    cell.alignment = {
      horizontal: "center",
      vertical: "middle",
    };

    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "C1E5F5" },
    };
  }

  addFixedStyledHeaderRow(
    headers: string[],
    rowNumber: number,
    columns: string[],
  ): void {
    headers.forEach((header, i) => {
      if (i >= columns.length) return;

      const cellAddress = `${columns[i]}${rowNumber}`;
      const cell = this.worksheet.getCell(cellAddress);

      cell.value = header;
      cell.font = { bold: true };
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFC000" },
      };
      cell.alignment = {
        horizontal: "center",
        vertical: "middle",
      };
    });
  }

  addDataRows(dataForRows: any): void {
    dataForRows.forEach((result: any) => {
      this.worksheet.addRow(result);
    });
  }

  /**
   * Send the Excel file as a response to client.
   * @param res - Express response object
   */
  async sendExcel(res: Response): Promise<void> {
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=${this.fileName}`,
    );

    await this.workbook.xlsx.write(res);
    res.end();
  }
}

export default ExcelExportService;
