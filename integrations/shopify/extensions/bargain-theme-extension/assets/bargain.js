(() => {
    "use strict";

    function bargain_shopify_data() {
        return window.BargainShopifyProductData;
    }

    class Bargain {
        constructor (negotiationType, prototype) {
            const data = bargain_shopify_data();

            // Initialize class properties
            this.buttonElement = null; 
            this.prototype = prototype; 
            this.negotiationType = negotiationType; 
            this.storeCurrencyCode = data.storeCurrencyCode; 
            this.currentlyShown = false;
            this.languageCode = data.languageCode; 
        }

        getPageType = (t) => {
            return "product" == t.pageType || "cart" == t.pageType
              ? t.pageType
              : "other";
        }

        createButtonElement = async (bargain_shopify_product_data) => {
            var bargainDiv = document.createElement("div");

            bargainDiv.setAttribute("id", "bargain-div-" + bargain_shopify_product_data.productId);
            bargainDiv.style.height = "auto"; 
            bargainDiv.style.width = "100%"; 
            bargainDiv.style.marginTop = "10px";
            bargainDiv.addEventListener('click', (event) => {
                console.log('Bargain Button Clicked');
        
                // Prevent the default action and stop propagation
                event.preventDefault();
                event.stopPropagation();
            });
            

            const container = document.querySelector('.product-form__buttons'); // Adjust selector as needed
            if (container) {
                container.appendChild(bargainDiv);
            }

            const isProductInRule = await this.getRuleForProduct(bargain_shopify_product_data);

            if (!isProductInRule) {
                console.log("Product has no rule, not creating button.");
                return;
            }            

            return container;
        }
        
        conditionallyShowButton(shouldBeShown) {
            this.currentlyShown = shouldBeShown;
            if (this.buttonElement) {
                this.buttonElement.setAttribute("show", shouldBeShown.toString());
            }
        }

        hideButton() {
            this.conditionallyShowButton(!1);
        }

        bargainLoaded() {
            console.debug("Bargain widget loaded");
        }

        getRuleForProduct = async(bargain_shopify_product_data) => {
            const { shopId, productId, currentVariantId } = bargain_shopify_product_data;

            const configuredApiUrl =
                (window.BargainConfig && window.BargainConfig.apiUrl) ||
                window.BARGAIN_API_URL;
            if (!configuredApiUrl) {
                console.error("Bargain: set window.BargainConfig.apiUrl or window.BARGAIN_API_URL");
                return;
            }
            const apiOrigin = String(configuredApiUrl)
                .trim()
                .replace(/\/+$/, "")
                .replace(/\/api\/v1$/, "");
            const endpoint = `${apiOrigin}/api/v1/store/shopify/rules`;

            try {
                // Making a fetch request to the endpoint
                const response = await fetch(`${endpoint}?shopify_id=${shopId}&product_id=${productId}`);

                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }

                // Parsing the response
                const ruleData = await response.json();

                const {items, slug, store} = ruleData.data;

                const target = document.getElementById("bargain-div-" + productId);
                if (window.Bargain && target) {
                    window.Bargain.init({
                        storeSlug: store.slug,
                        productId: productId.toString(),
                        variantId: currentVariantId ? currentVariantId.toString() : undefined,
                        ruleSlug: slug,
                        apiUrl: apiOrigin,
                        target: target
                    });
                }
                return items.some(item => item.product_id === productId.toString());

            } catch (error) {
                console.error('Error fetching rule:', error);
                this.hideButton(); // Hide the button in case of error
            }

        }
    }
    

    // Main initialization function
    function initBargain() {
        var bargain_shopify_product_data =  window.BargainShopifyProductData

        const negotiationType = "some-negotiation-type"; // Define your negotiation type
        const prototype = "some-prototype"; // Define your prototype if needed

        const bargainInstance = new Bargain(negotiationType, prototype);
        bargainInstance.bargainLoaded();

        if (window.BargainShopifyProductData && window.BargainShopifyProductData.productId) {           
            const productId = window.BargainShopifyProductData.productId;
            if (productId) {
                bargainInstance.createButtonElement(bargain_shopify_product_data);
            }
        }
        
    }

    document.addEventListener('DOMContentLoaded', initBargain);

})();
