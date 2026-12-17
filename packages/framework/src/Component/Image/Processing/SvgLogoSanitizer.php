<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Component\Image\Processing;

use DOMComment;
use DOMDocument;
use DOMElement;
use DOMText;
use Symfony\Component\Config\Util\Exception\XmlParsingException;
use Symfony\Component\Config\Util\XmlUtils;

class SvgLogoSanitizer
{
    // Temporary upload previews are generated before Symfony validates the 2M transport logo limit.
    protected const int MAX_BYTES = 2_000_000;
    protected const string SVG_NAMESPACE = 'http://www.w3.org/2000/svg';
    protected const array ELEMENTS = [
        'svg', 'g', 'path', 'circle', 'ellipse', 'line', 'polygon', 'polyline', 'rect',
        'defs', 'linearGradient', 'radialGradient', 'stop', 'clipPath', 'title', 'desc',
    ];
    protected const array ATTRIBUTES = [
        'version', 'viewBox', 'preserveAspectRatio', 'width', 'height', 'd', 'points', 'transform',
        'x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r', 'rx', 'ry', 'fx', 'fy',
        'opacity', 'fill-opacity', 'fill-rule', 'clip-rule', 'stroke-width', 'stroke-opacity',
        'stroke-linecap', 'stroke-linejoin', 'stroke-miterlimit', 'stroke-dasharray', 'stroke-dashoffset',
        'gradientUnits', 'gradientTransform', 'spreadMethod', 'offset', 'stop-opacity', 'clipPathUnits', 'id',
    ];

    public function sanitize(string $contents): ?string
    {
        if (strlen($contents) > static::MAX_BYTES || trim($contents) === '') {
            return null;
        }

        try {
            $source = XmlUtils::parse($contents);
        } catch (XmlParsingException) {
            return null;
        }

        $root = $source->documentElement;

        if ($root === null || $root->localName !== 'svg') {
            return null;
        }

        $document = new DOMDocument('1.0', 'UTF-8');
        $logo = $this->copyElement($root, $document);

        if ($logo === null) {
            return null;
        }

        $document->appendChild($logo);

        return $document->saveXML($logo) ?: null;
    }

    protected function copyElement(DOMElement $source, DOMDocument $document): ?DOMElement
    {
        if ($source->namespaceURI !== self::SVG_NAMESPACE || !in_array($source->localName, self::ELEMENTS, true)) {
            return null;
        }

        $element = $document->createElementNS(self::SVG_NAMESPACE, $source->localName);

        foreach ($source->attributes as $attribute) {
            if ($attribute->namespaceURI !== null || !$this->isAllowedAttribute($attribute->name, $attribute->value)) {
                return null;
            }

            $element->setAttribute($attribute->name, $attribute->value);
        }

        foreach ($source->childNodes as $child) {
            if ($child instanceof DOMComment) {
                continue;
            }

            if ($child instanceof DOMText) {
                $element->appendChild($document->createTextNode($child->data));

                continue;
            }

            $copy = $child instanceof DOMElement ? $this->copyElement($child, $document) : null;

            if ($copy === null) {
                return null;
            }

            $element->appendChild($copy);
        }

        return $element;
    }

    protected function isAllowedAttribute(string $name, string $value): bool
    {
        if (in_array($name, ['fill', 'stroke', 'stop-color', 'clip-path'], true)) {
            // Paint and clipping can reference resources. Allow only colors and same-document fragments.
            return preg_match('/\A(?:[a-zA-Z]+|#[a-fA-F0-9]{3,8}|rgba?\([0-9.,% ]+\)|url\(#[a-zA-Z_][\w.-]*\))\z/', trim($value)) === 1;
        }

        return in_array($name, self::ATTRIBUTES, true);
    }
}
