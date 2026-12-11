import { DropzoneControlled } from 'components/Forms/Dropzone/DropzoneControlled';
import { FormLine } from 'components/Forms/Lib/FormLine';
import { useForm } from 'react-hook-form';
import { StyleguidePreview, StyleguideRules, StyleguideSpecimen } from './StyleguideElements';

type StyleguideDropzoneFormValues = {
    images: File[];
    disabledImages: File[];
};

const DROPZONE_LEGEND = 'You can attach up to 5 images in JPG or PNG format, each up to 10 MB.';

export const StyleguideDropzone: FC = () => {
    const { control } = useForm<StyleguideDropzoneFormValues>({ defaultValues: { images: [], disabledImages: [] } });

    return (
        <>
            <StyleguidePreview className="flex flex-col gap-8">
                <StyleguideSpecimen
                    className="w-full max-w-xl"
                    hint="with previews of the images"
                    label="DropzoneControlled"
                >
                    <DropzoneControlled
                        showPreviews
                        control={control}
                        formName="styleguide-dropzone-form"
                        label="Drag & drop some files here, or click to select files"
                        name="images"
                        legend={DROPZONE_LEGEND}
                        render={(dropzone) => <FormLine>{dropzone}</FormLine>}
                    />
                </StyleguideSpecimen>

                <StyleguideSpecimen className="w-full max-w-xl" label="disabled">
                    <DropzoneControlled
                        disabled
                        control={control}
                        formName="styleguide-dropzone-form"
                        label="Drag & drop some files here, or click to select files"
                        name="disabledImages"
                        legend={DROPZONE_LEGEND}
                        render={(dropzone) => <FormLine>{dropzone}</FormLine>}
                    />
                </StyleguideSpecimen>
            </StyleguidePreview>

            <StyleguideRules
                rules={[
                    'A dropzone attaches images to a form, e.g. to a product review or a complaint. Files can be dropped on it or picked after a click or Enter.',
                    'It accepts JPG and PNG, adds new files to the selected ones and skips a file that is already selected. Every form describes its limits in the required legend and validates them.',
                    'The selected files are listed under the dropzone with a button to remove each of them, with image previews when showPreviews is set.',
                ]}
            />
        </>
    );
};
