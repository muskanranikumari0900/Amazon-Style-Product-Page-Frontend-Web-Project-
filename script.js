// script.js - Interactive capabilities for Amazon-Style Product Page

document.addEventListener('DOMContentLoaded', () => {

    // ---------------- Image Gallery Functionality ----------------
    const mainImage = document.getElementById('main-image');
    const thumbnails = document.querySelectorAll('.thumbnail');
    const zoomLens = document.getElementById('zoom-lens');
    const resultWindow = document.getElementById('zoom-result-window');
    const imgContainer = document.getElementById('main-image-container');

    thumbnails.forEach(thumbnail => {
        thumbnail.addEventListener('mouseover', function() {
            // Remove active class from all
            thumbnails.forEach(t => t.classList.remove('active'));
            // Add active class to hovered
            this.classList.add('active');
            
            // Update main image src
            const largeSrc = this.getAttribute('data-large');
            const displaySrc = this.getAttribute('src');
            
            // Actually use the displaySrc for the physical image,
            // and keep largeSrc for the zoom effect if needed.
            mainImage.src = largeSrc; // Assuming Unsplash serves quickly.
        });
    });

    // ---------------- Image Zoom Functionality ----------------
    let cx, cy;

    function initZoom() {
        // Wait for image to load to get accurate dimensions
        if (mainImage.complete) {
            setupZoom();
        } else {
            mainImage.addEventListener('load', setupZoom);
        }
    }

    function setupZoom() {
        // Prepare the result window background
        resultWindow.style.backgroundImage = `url('${mainImage.src}')`;
        
        // Calculate ratio between result window and lens
        cx = resultWindow.offsetWidth / zoomLens.offsetWidth;
        cy = resultWindow.offsetHeight / zoomLens.offsetHeight;
        
        resultWindow.style.backgroundSize = `${mainImage.width * cx}px ${mainImage.height * cy}px`;
    }

    function moveLens(e) {
        e.preventDefault();
        
        // On mobile/tablets where zoom is hidden via CSS, skip computing
        if(window.innerWidth <= 1024) return;
        
        // Setup dynamically in case image source changed
        resultWindow.style.backgroundImage = `url('${mainImage.src}')`;
        cx = resultWindow.offsetWidth / zoomLens.offsetWidth;
        cy = resultWindow.offsetHeight / zoomLens.offsetHeight;
        resultWindow.style.backgroundSize = `${mainImage.width * cx}px ${mainImage.height * cy}px`;

        const pos = getCursorPos(e);
        let x = pos.x - (zoomLens.offsetWidth / 2);
        let y = pos.y - (zoomLens.offsetHeight / 2);

        // Prevent lens from being positioned outside the image:
        if (x > mainImage.width - zoomLens.offsetWidth) x = mainImage.width - zoomLens.offsetWidth;
        if (x < 0) x = 0;
        if (y > mainImage.height - zoomLens.offsetHeight) y = mainImage.height - zoomLens.offsetHeight;
        if (y < 0) y = 0;

        zoomLens.style.left = x + "px";
        zoomLens.style.top = y + "px";

        // Display what lens "sees"
        resultWindow.style.backgroundPosition = `-${x * cx}px -${y * cy}px`;
    }

    function getCursorPos(e) {
        let a, x = 0, y = 0;
        e = e || window.event;
        // Get the x and y positions of the image:
        a = mainImage.getBoundingClientRect();
        // Calculate cursor x and y coordinates, relative to image:
        x = e.pageX - a.left - window.pageXOffset;
        y = e.pageY - a.top - window.pageYOffset;
        return { x: x, y: y };
    }

    imgContainer.addEventListener("mousemove", moveLens);
    zoomLens.addEventListener("mousemove", moveLens);
    
    // Show/hide lens and result window on hover
    imgContainer.addEventListener("mouseenter", () => {
        if(window.innerWidth > 1024) {
            zoomLens.style.opacity = "1";
            zoomLens.style.visibility = "visible";
            resultWindow.style.opacity = "1";
            resultWindow.style.visibility = "visible";
            setupZoom();
        }
    });
    
    imgContainer.addEventListener("mouseleave", () => {
        zoomLens.style.opacity = "0";
        zoomLens.style.visibility = "hidden";
        resultWindow.style.opacity = "0";
        resultWindow.style.visibility = "hidden";
    });

    // Re-initialize zoom on resize
    window.addEventListener('resize', () => {
        if(window.innerWidth > 1024 && mainImage.width > 0) {
            setupZoom();
        }
    });

    // Init on load
    initZoom();

    // ---------------- Tab Switching Functionality ----------------
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            // Add active to current
            btn.classList.add('active');
            const targetId = btn.getAttribute('data-target');
            document.getElementById(targetId).classList.add('active');
        });
    });

    // ---------------- Add to Cart & Toast Notification ----------------
    const addToCartBtn = document.getElementById('add-to-cart-btn');
    const cartCountDisplay = document.getElementById('cart-count');
    const quantitySelect = document.getElementById('quantity');
    const toastContainer = document.getElementById('toast-container');
    
    let cartTotal = 0;

    addToCartBtn.addEventListener('click', () => {
        const qty = parseInt(quantitySelect.value, 10);
        cartTotal += qty;
        
        // Update Cart Header Count
        cartCountDisplay.textContent = cartTotal;
        
        // Button slight animation feedback
        addToCartBtn.textContent = 'Added to Cart!';
        addToCartBtn.style.backgroundColor = '#f7ca00';
        
        setTimeout(() => {
            addToCartBtn.textContent = 'Add to Cart';
            addToCartBtn.style.backgroundColor = 'var(--amz-yellow)';
        }, 1500);

        // Show toast
        showToast(`Added ${qty} item(s) to Cart`);
    });

    function showToast(message) {
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `<i class="fa-solid fa-circle-check"></i> <span>${message}</span>`;
        
        toastContainer.appendChild(toast);
        
        // Remove from DOM after animation finishes
        setTimeout(() => {
            if(toastContainer.contains(toast)) {
                toastContainer.removeChild(toast);
            }
        }, 3500); // 3.3s fade out + buffer
    }
});
