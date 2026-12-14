import { Cell, CellHead, CellMinor, Row, Table } from 'components/Basic/Table/Table';
import { StyleguidePreview, StyleguideSubSection } from './StyleguideElements';

const STYLEGUIDE_TABLE_ROWS = [
    { number: '2026000124', created: 'Nov 12, 2026', status: 'Delivered', items: 3, total: '€98.40' },
    { number: '2026000131', created: 'Nov 18, 2026', status: 'Ready for personal pickup', items: 1, total: '€25.90' },
    { number: '2026000140', created: 'Dec 2, 2026', status: 'In progress', items: 12, total: '€612.00' },
];

const STYLEGUIDE_CMS_TABLE_ROWS = [
    ['Size', 'Chest', 'Waist'],
    ['S', '88-96 cm', '76-84 cm'],
    ['M', '96-104 cm', '84-92 cm'],
    ['L', '104-112 cm', '92-100 cm'],
];

// a table is a card of its own and sits on the page background in the shop, a grey canvas would hide its edges
const TABLE_PREVIEW_CLASS_NAME = 'bg-transparent p-0 vl:p-0';

export const StyleguideTables: FC = () => {
    return (
        <>
            <StyleguideSubSection
                description="A light header and rows divided by lines. Amounts align to the right, short values that must not break use isWithoutWrap."
                title="Regular table"
            >
                <StyleguidePreview className={TABLE_PREVIEW_CLASS_NAME}>
                    <Table
                        head={
                            <Row>
                                <CellHead>Order</CellHead>
                                <CellHead isWithoutWrap>Created</CellHead>
                                <CellHead className="min-w-37.5">Status</CellHead>
                                <CellHead align="center">Items</CellHead>
                                <CellHead align="right">Total</CellHead>
                            </Row>
                        }
                    >
                        {STYLEGUIDE_TABLE_ROWS.map((row) => (
                            <Row key={row.number}>
                                <Cell className="font-semibold">{row.number}</Cell>
                                <CellMinor isWithoutWrap>{row.created}</CellMinor>
                                <Cell>{row.status}</Cell>
                                <Cell align="center">{row.items}</Cell>
                                <Cell isWithoutWrap align="right">
                                    {row.total}
                                </Cell>
                            </Row>
                        ))}
                    </Table>
                </StyleguidePreview>
            </StyleguideSubSection>

            <StyleguideSubSection
                description="Tables inserted by editors in the CMS (.gjs-table-custom inside .user-text) look the same. The secondary variant divides the columns too and its first row is the header."
                title="CMS table"
            >
                <StyleguidePreview className={TABLE_PREVIEW_CLASS_NAME}>
                    <div className="user-text flex flex-col gap-6">
                        {(['default', 'secondary'] as const).map((variant) => (
                            <div key={variant} className="gjs-table-custom my-0">
                                <table className={variant}>
                                    <tbody>
                                        {STYLEGUIDE_CMS_TABLE_ROWS.map((row) => (
                                            <tr key={row[0]}>
                                                {row.map((value) => (
                                                    <td key={value}>{value}</td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ))}
                    </div>
                </StyleguidePreview>
            </StyleguideSubSection>

            <StyleguideSubSection
                description="Pairs of a label and a value, used on the personal data detail page."
                title="Key and value table"
            >
                <StyleguidePreview className={TABLE_PREVIEW_CLASS_NAME}>
                    <Table className="max-w-96">
                        <Row className="flex flex-col md:flex-row">
                            <Cell className="flex-1 p-0">
                                <div className="border-border-less border-b px-4 py-3 font-heading text-base">
                                    Title of the section
                                </div>

                                <Table className="border-0 p-0">
                                    <Row>
                                        <CellMinor>General value</CellMinor>
                                        <Cell>General value</Cell>
                                    </Row>

                                    <Row>
                                        <CellMinor>General value</CellMinor>
                                        <Cell>General value</Cell>
                                    </Row>
                                </Table>
                            </Cell>
                        </Row>
                    </Table>
                </StyleguidePreview>
            </StyleguideSubSection>
        </>
    );
};
