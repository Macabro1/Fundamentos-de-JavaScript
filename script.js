// Variables globales
let selectedImage = null;
let imageCounter = 0;

// URLs de imágenes por defecto para ejemplos
const defaultImages = [
    'https://images.unsplash.com/photo-1506744038136-46273834b3fb',
    'https://images.unsplash.com/photo-1519681393784-d120267933ba',
    'https://images.unsplash.com/photo-1518837695005-2083093ee35b',
    'https://images.unsplash.com/photo-1493246507139-91e8fad9978e',
    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4',
    'https://images.unsplash.com/photo-1532274402911-5a369e4c4bb5'
];

// Cuando el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', function() {
    // Referencias a elementos del DOM
    const imageUrlInput = document.getElementById('imageUrl');
    const addButton = document.getElementById('addButton');
    const deleteButton = document.getElementById('deleteButton');
    const clearButton = document.getElementById('clearButton');
    const addSampleButton = document.getElementById('addSampleButton');
    const gallery = document.getElementById('gallery');
    const imageCounterElement = document.getElementById('imageCounter');
    const toggleThemeButton = document.getElementById('toggleTheme');
    const githubLink = document.getElementById('githubLink');

    // Inicializar la galería
    initGallery();

    // Evento para agregar imagen con el botón
    addButton.addEventListener('click', addImageFromInput);

    // Evento para agregar imagen con Enter
    imageUrlInput.addEventListener('keydown', function(event) {
        if (event.key === 'Enter') {
            addImageFromInput();
        }
    });

    // Evento para eliminar imagen seleccionada
    deleteButton.addEventListener('click', deleteSelectedImage);

    // Evento para limpiar la galería
    clearButton.addEventListener('click', clearGallery);

    // Evento para agregar imágenes de ejemplo
    addSampleButton.addEventListener('click', addSampleImages);

    // Evento para cambiar entre modo claro/oscuro
    toggleThemeButton.addEventListener('click', toggleTheme);

    // Configurar enlace de GitHub
    githubLink.addEventListener('click', function(e) {
        e.preventDefault();
        window.open('https://github.com', '_blank');
    });

    // Evento global para eliminar con tecla Supr
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Delete' && selectedImage) {
            deleteSelectedImage();
        }
    });

    // Función para inicializar la galería
    function initGallery() {
        updateImageCounter();
    }

    // Función para agregar imagen desde el input
    function addImageFromInput() {
        const url = imageUrlInput.value.trim();
        
        if (!url) {
            showMessage('Por favor, ingresa una URL válida', 'error');
            imageUrlInput.focus();
            return;
        }
        
        // Validar que sea una URL de imagen válida
        if (!isValidImageUrl(url)) {
            showMessage('La URL no parece ser de una imagen válida. Intenta con una URL que termine en .jpg, .png, etc.', 'error');
            return;
        }
        
        // Crear y agregar la imagen
        createImageElement(url);
        
        // Limpiar el input
        imageUrlInput.value = '';
        imageUrlInput.focus();
        
        showMessage('Imagen agregada exitosamente', 'success');
    }

    // Función para validar URL de imagen
    function isValidImageUrl(url) {
        // Patrón simple para verificar extensiones de imagen comunes
        const imagePattern = /\.(jpeg|jpg|gif|png|bmp|webp|svg)(\?.*)?$/i;
        
        // También aceptamos URLs de Unsplash y Picsum
        if (url.includes('unsplash.com') || url.includes('picsum.photos')) {
            return true;
        }
        
        return imagePattern.test(url);
    }

    // Función para crear un elemento de imagen
    function createImageElement(url) {
        // Eliminar el mensaje de galería vacía si existe
        const emptyGallery = gallery.querySelector('.empty-gallery');
        if (emptyGallery) {
            emptyGallery.remove();
        }
        
        // Incrementar contador
        imageCounter++;
        
        // Crear contenedor de la imagen
        const imageContainer = document.createElement('div');
        imageContainer.className = 'image-container';
        imageContainer.dataset.id = imageCounter;
        
        // Crear número de imagen
        const imageNumber = document.createElement('div');
        imageNumber.className = 'image-number';
        imageNumber.textContent = imageCounter;
        
        // Crear elemento de imagen
        const img = document.createElement('img');
        img.src = url;
        img.alt = `Imagen ${imageCounter} de la galería`;
        
        // Configurar carga de imagen con manejo de errores
        img.onload = function() {
            imageContainer.classList.add('loaded');
        };
        
        img.onerror = function() {
            showMessage('No se pudo cargar la imagen. Verifica que la URL sea correcta.', 'error');
            imageContainer.remove();
            imageCounter--;
            updateImageCounter();
            
            // Si no hay imágenes, mostrar mensaje de galería vacía
            if (gallery.children.length === 0) {
                showEmptyGalleryMessage();
            }
        };
        
        // Crear overlay para la imagen
        const overlay = document.createElement('div');
        overlay.className = 'image-overlay';
        overlay.innerHTML = `<small>Haz clic para seleccionar</small>`;
        
        // Agregar evento de clic para seleccionar imagen
        imageContainer.addEventListener('click', function() {
            selectImage(this);
        });
        
        // Ensamblar el contenedor
        imageContainer.appendChild(imageNumber);
        imageContainer.appendChild(img);
        imageContainer.appendChild(overlay);
        
        // Agregar a la galería
        gallery.appendChild(imageContainer);
        
        // Actualizar contador
        updateImageCounter();
        
        // Seleccionar automáticamente la nueva imagen
        selectImage(imageContainer);
    }

    // Función para seleccionar una imagen
    function selectImage(imageElement) {
        // Si ya está seleccionada, deseleccionar
        if (selectedImage === imageElement) {
            imageElement.classList.remove('selected');
            selectedImage = null;
            deleteButton.disabled = true;
            return;
        }
        
        // Deseleccionar imagen anterior si existe
        if (selectedImage) {
            selectedImage.classList.remove('selected');
        }
        
        // Seleccionar nueva imagen
        imageElement.classList.add('selected');
        selectedImage = imageElement;
        deleteButton.disabled = false;
        
        // Desplazarse suavemente a la imagen seleccionada
        imageElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    // Función para eliminar la imagen seleccionada
    function deleteSelectedImage() {
        if (!selectedImage) return;
        
        // Agregar animación de desvanecimiento
        selectedImage.classList.add('fade-out');
        
        // Esperar a que termine la animación antes de eliminar
        setTimeout(() => {
            selectedImage.remove();
            selectedImage = null;
            deleteButton.disabled = true;
            
            // Actualizar contador
            updateImageCounter();
            
            // Si no hay imágenes, mostrar mensaje de galería vacía
            if (gallery.children.length === 0) {
                showEmptyGalleryMessage();
            }
            
            showMessage('Imagen eliminada exitosamente', 'success');
        }, 300);
    }

    // Función para limpiar toda la galería
    function clearGallery() {
        if (gallery.children.length === 0) {
            showMessage('La galería ya está vacía', 'info');
            return;
        }
        
        if (!confirm('¿Estás seguro de que quieres eliminar todas las imágenes?')) {
            return;
        }
        
        // Agregar animación de desvanecimiento a todas las imágenes
        const images = gallery.querySelectorAll('.image-container');
        images.forEach(img => {
            img.classList.add('fade-out');
        });
        
        // Esperar a que termine la animación antes de eliminar
        setTimeout(() => {
            gallery.innerHTML = '';
            selectedImage = null;
            deleteButton.disabled = true;
            imageCounter = 0;
            updateImageCounter();
            showEmptyGalleryMessage();
            showMessage('Galería limpiada exitosamente', 'success');
        }, 300);
    }

    // Función para agregar imágenes de ejemplo
    function addSampleImages() {
        // Eliminar mensaje de galería vacía si existe
        const emptyGallery = gallery.querySelector('.empty-gallery');
        if (emptyGallery) {
            emptyGallery.remove();
        }
        
        // Agregar cada imagen de ejemplo
        defaultImages.forEach((url, index) => {
            // Agregar parámetros para obtener diferentes imágenes de Unsplash
            const imageUrl = `${url}?w=400&h=300&fit=crop&crop=entropy&auto=format&${index}`;
            
            // Usar un pequeño retraso para agregar las imágenes una por una
            setTimeout(() => {
                createImageElement(imageUrl);
            }, index * 100);
        });
        
        showMessage(`Agregando ${defaultImages.length} imágenes de ejemplo...`, 'info');
    }

    // Función para mostrar mensaje de galería vacía
    function showEmptyGalleryMessage() {
        gallery.innerHTML = `
            <div class="empty-gallery">
                <i class="fas fa-image"></i>
                <h3>Galería vacía</h3>
                <p>Agrega imágenes usando el formulario superior o el botón "Agregar Imágenes de Ejemplo"</p>
            </div>
        `;
    }

    // Función para actualizar el contador de imágenes
    function updateImageCounter() {
        const imageCount = gallery.querySelectorAll('.image-container').length;
        imageCounterElement.textContent = `${imageCount} ${imageCount === 1 ? 'imagen' : 'imágenes'}`;
    }

    // Función para mostrar mensajes temporales
    function showMessage(message, type) {
        // Eliminar mensaje anterior si existe
        const existingMessage = document.querySelector('.message');
        if (existingMessage) {
            existingMessage.remove();
        }
        
        // Crear nuevo mensaje
        const messageElement = document.createElement('div');
        messageElement.className = `message message-${type}`;
        messageElement.innerHTML = `
            <i class="fas fa-${type === 'error' ? 'exclamation-circle' : type === 'success' ? 'check-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;
        
        // Estilos para el mensaje
        const styles = `
            .message {
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 15px 20px;
                border-radius: 10px;
                display: flex;
                align-items: center;
                gap: 10px;
                z-index: 1000;
                animation: slideIn 0.3s ease, fadeOut 0.3s ease 2.7s forwards;
                box-shadow: 0 5px 15px rgba(0,0,0,0.1);
                max-width: 400px;
            }
            .message-error {
                background-color: #f8d7da;
                color: #721c24;
                border-left: 4px solid #f5c6cb;
            }
            .message-success {
                background-color: #d4edda;
                color: #155724;
                border-left: 4px solid #c3e6cb;
            }
            .message-info {
                background-color: #d1ecf1;
                color: #0c5460;
                border-left: 4px solid #bee5eb;
            }
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        
        // Agregar estilos si no existen
        if (!document.querySelector('#message-styles')) {
            const styleSheet = document.createElement('style');
            styleSheet.id = 'message-styles';
            styleSheet.textContent = styles;
            document.head.appendChild(styleSheet);
        }
        
        // Agregar mensaje al DOM
        document.body.appendChild(messageElement);
        
        // Eliminar mensaje después de 3 segundos
        setTimeout(() => {
            if (messageElement.parentNode) {
                messageElement.remove();
            }
        }, 3000);
    }

    // Función para alternar entre modo claro y oscuro
    function toggleTheme() {
        document.body.classList.toggle('dark-mode');
        const icon = toggleThemeButton.querySelector('i');
        
        if (document.body.classList.contains('dark-mode')) {
            icon.className = 'fas fa-sun';
            toggleThemeButton.innerHTML = '<i class="fas fa-sun"></i> Modo Claro';
            showMessage('Modo oscuro activado', 'info');
        } else {
            icon.className = 'fas fa-moon';
            toggleThemeButton.innerHTML = '<i class="fas fa-moon"></i> Modo Oscuro';
            showMessage('Modo claro activado', 'info');
        }
    }
});
