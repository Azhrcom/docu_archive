// Main JavaScript for DocuArchive

document.addEventListener('DOMContentLoaded', function() {
    // Initialize drag and drop upload
    const uploadZone = document.getElementById('upload-zone');
    if (uploadZone) {
        const fileInput = document.getElementById('file-input');
        
        uploadZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadZone.classList.add('dragover');
        });
        
        uploadZone.addEventListener('dragleave', () => {
            uploadZone.classList.remove('dragover');
        });
        
        uploadZone.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadZone.classList.remove('dragover');
            
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                fileInput.files = files;
                // Trigger change event
                const event = new Event('change', { bubbles: true });
                fileInput.dispatchEvent(event);
            }
        });
        
        uploadZone.addEventListener('click', () => {
            fileInput.click();
        });
        
        fileInput.addEventListener('change', (e) => {
            const fileName = e.target.files[0]?.name;
            if (fileName) {
                const fileNameDisplay = document.getElementById('file-name-display');
                if (fileNameDisplay) {
                    fileNameDisplay.textContent = fileName;
                }
            }
        });
    }
    
    // Auto-hide messages after 5 seconds
    const messages = document.querySelectorAll('[x-data="{ show: true }"]');
    messages.forEach(msg => {
        setTimeout(() => {
            msg.__x.$data.show = false;
        }, 5000);
    });
});

// File size validation
function validateFileSize(input, maxSize) {
    if (input.files[0] && input.files[0].size > maxSize) {
        alert(`File size exceeds maximum allowed size of ${maxSize / 1048576}MB`);
        input.value = '';
        return false;
    }
    return true;
}
