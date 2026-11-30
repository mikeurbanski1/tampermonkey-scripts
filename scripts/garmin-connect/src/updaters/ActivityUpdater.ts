import $ from 'jquery';

import { Settings } from '../models';
import { waitForElement } from '../utils/utils';
import { AbstractUpdater } from './AbstractUpdater';

export class ActivityUpdater extends AbstractUpdater {
    constructor() {
        super({ name: 'ActivityUpdater', order: 10 });
    }

    public shouldRun(settings: Settings): boolean {
        return window.location.pathname.match(/\/app\/activity\/\d+/) != null;
    }

    private normalizeRow(row: Record<string, string>): void {
        // Time and Cumulative Time come in H:MM:SS[.s] format, we want to convert them to seconds
        for (const key of ['Time', 'Cumulative Time']) {
            if (row[key]) {
                const timeParts = row[key].split(':').map(parseFloat);
                if (timeParts.length === 3) {
                    row[key] = (timeParts[0]! * 3600 + timeParts[1]! * 60 + timeParts[2]!).toString();
                } else if (timeParts.length === 2) {
                    row[key] = (timeParts[0]! * 60 + timeParts[1]!).toString();
                }
            }
        }

        row['Time (h)'] = (Math.round((parseFloat(row['Time']!) * 100) / 3600) / 100).toString();
    }

    public async run(settings: Settings) {
        const lapsActiveSelector = () => $('.SortableTable_table__qMhY9 ');

        console.log('Waiting for laps table to load...');

        const lapsTable = await waitForElement(lapsActiveSelector);

        console.log('Laps table loaded:', lapsTable);

        const headerValues = lapsTable
            .find('thead tr')
            .first()
            .find('th')
            .map((_, th) => $(th).text().trim())
            .get();

        const columnIndexMap = headerValues.reduce(
            (map, header, index) => {
                map[header] = index;
                return map;
            },
            {} as Record<string, number>
        );

        const columnsToExtract = [
            'Laps',
            'Time',
            'Time (h)',
            'Distance',
            'Avg Speed',
            'Max Speed',
            'Normalized Power® (NP®)',
            'Balance Left (%)',
            'Balance Right (%)',
            'Avg Power',
            'Avg HR',
            'Max HR',
            'Total Ascent',
            'Avg Bike Cadence',
            'Calories',
        ];

        const flatTableData = lapsTable
            .find('tbody tr')
            .map((_, tr) => {
                return $(tr)
                    .find('td')
                    .map((_, td) => $(td).text().trim())
                    .get();
            })
            .get();

        const tableData: Record<string, string>[] = [];
        for (let i = 0; i < flatTableData.length; i += headerValues.length) {
            const row = flatTableData.slice(i, i + headerValues.length);
            const rowData: Record<string, string> = {};
            for (const column of columnsToExtract) {
                const index = columnIndexMap[column];
                if (index !== undefined) {
                    rowData[column] = row[index]!;
                }
            }
            this.normalizeRow(rowData);

            tableData.push(rowData);
        }

        const tableFooterValues = lapsTable
            .find('tfoot tr')
            .first()
            .find('td')
            .map((_, td) => $(td).text().trim())
            .get();

        const footerData: Record<string, string> = {};
        for (const column of columnsToExtract) {
            const index = columnIndexMap[column];
            if (index !== undefined) {
                footerData[column] = tableFooterValues[index]!;
            }
            this.normalizeRow(footerData);
        }

        console.log('Lap table headers:', columnsToExtract);
        console.log('Lap table data:', tableData);
        console.log('Lap table footer:', footerData);

        const tableRows = [
            columnsToExtract,
            ...tableData.map((row) => columnsToExtract.map((col) => row[col] || '')),
            columnsToExtract.map((col) => footerData[col] || ''),
        ];

        const firstFooterCell = lapsTable.find('tfoot tr').first().find('td').first();

        const origText = firstFooterCell.text();

        // make it a clickable link that will copy the table
        firstFooterCell
            .html(
                `<a href="#" id="copy-laps-table" style="color: inherit; text-decoration: underline;">${origText} 📋</a>`
            )
            .on('click', (e) => {
                e.preventDefault();
                const tableText = tableRows.map((row) => row.join('\t')).join('\n');
                navigator.clipboard.writeText(tableText).then(
                    () => {
                        console.log('Lap table copied to clipboard');
                        firstFooterCell.html(
                            `<a href="#" id="copy-laps-table" style="color: inherit; text-decoration: underline;">${origText} ✅</a>`
                        );
                        setTimeout(() => {
                            firstFooterCell.html(
                                `<a href="#" id="copy-laps-table" style="color: inherit; text-decoration: underline;">${origText} 📋</a>`
                            );
                        }, 2000);
                    },
                    (err) => {
                        console.error('Could not copy lap table: ', err);
                    }
                );
            });
    }
}
