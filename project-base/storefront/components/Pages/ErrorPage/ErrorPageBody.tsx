export type ErrorPageBodyProps = {
    heading: string;
    statusCode: string | number;
    text: string;
};

export const ErrorPageBody: FC<ErrorPageBodyProps> = ({ children, heading, statusCode, text }) => (
    <section className="flex flex-col gap-4">
        <span className="font-secondary text-text-primary mx-auto text-7xl font-semibold tracking-normal select-none lg:text-9xl">
            {statusCode}
        </span>

        <h1 className="text-center">{heading}</h1>

        <p className="mx-auto max-w-130 text-center text-balance">{text}</p>

        {children}
    </section>
);
