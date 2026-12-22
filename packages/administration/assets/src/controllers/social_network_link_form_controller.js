import { Controller } from '@hotwired/stimulus';

/*
 * Shows the link name only for custom links, links to social networks are named after the network.
 * Used by SocialNetworkLinkFormType.html.twig.
 */
export default class extends Controller {
    static targets = ['typeSelect', 'name'];
    static values = { customType: String };

    connect() {
        this.updateNameVisibility();
    }

    updateNameVisibility() {
        this.nameTarget.hidden = this.typeSelectTarget.value !== this.customTypeValue;
    }
}
