document.addEventListener('DOMContentLoaded', () => {
    const gallery = document.getElementById('gallery');
    const selectedStickers = new Set();
    
    // Generate 120 stickers dynamically
    for (let i = 1; i <= 120; i++) {
        const paddedNum = String(i).padStart(3, '0');
        const fileName = `sticker${paddedNum}.png`;
        
        const card = document.createElement('div');
        card.className = 'sticker-card';
        
        const img = document.createElement('img');
        img.src = `sticker/${fileName}`;
        img.alt = `Sticker ${paddedNum}`;
        img.loading = 'lazy'; // Improve performance by lazy loading images
        
        const viewBtn = document.createElement('button');
        viewBtn.className = 'sticker-dl-btn view-btn';
        viewBtn.innerHTML = `<i class="fa-solid fa-eye"></i>`;
        viewBtn.title = '放大預覽';
        viewBtn.onclick = (e) => {
            e.stopPropagation();
            openLightbox(`sticker/${fileName}`);
        };

        const downloadBtn = document.createElement('button');
        downloadBtn.className = 'sticker-dl-btn';
        downloadBtn.innerHTML = `<i class="fa-solid fa-download"></i>`;
        downloadBtn.title = '下載此貼圖';
        downloadBtn.onclick = (e) => {
            e.stopPropagation();
            downloadImage(`sticker/${fileName}`, fileName);
        };
        
        const actionGroup = document.createElement('div');
        actionGroup.className = 'action-group';
        actionGroup.appendChild(viewBtn);
        actionGroup.appendChild(downloadBtn);
        
        card.addEventListener('click', () => {
            card.classList.toggle('selected');
            if (card.classList.contains('selected')) {
                selectedStickers.add(i);
            } else {
                selectedStickers.delete(i);
            }
            updateBatchBtnText();
        });
        
        card.appendChild(img);
        card.appendChild(actionGroup);
        gallery.appendChild(card);
    }

    // Mascot Draggable Logic
    const mascot = document.getElementById('mascot');
    let isDragging = false;
    let initialX;
    let initialY;
    let xOffset = 0;
    let yOffset = 0;

    // Listeners for mouse and touch
    mascot.addEventListener('mousedown', dragStart);
    document.addEventListener('mousemove', drag);
    document.addEventListener('mouseup', dragEnd);
    
    mascot.addEventListener('touchstart', dragStart, {passive: false});
    document.addEventListener('touchmove', drag, {passive: false});
    document.addEventListener('touchend', dragEnd);

    function dragStart(e) {
        if (e.type === 'touchstart') {
            initialX = e.touches[0].clientX - xOffset;
            initialY = e.touches[0].clientY - yOffset;
        } else {
            initialX = e.clientX - xOffset;
            initialY = e.clientY - yOffset;
        }

        if (e.target === mascot || mascot.contains(e.target)) {
            isDragging = true;
        }
    }

    function drag(e) {
        if (isDragging) {
            e.preventDefault();
            
            let currentX, currentY;

            if (e.type === 'touchmove') {
                currentX = e.touches[0].clientX - initialX;
                currentY = e.touches[0].clientY - initialY;
            } else {
                currentX = e.clientX - initialX;
                currentY = e.clientY - initialY;
            }

            xOffset = currentX;
            yOffset = currentY;

            setTranslate(currentX, currentY, mascot);
        }
    }

    function setTranslate(xPos, yPos, el) {
        el.style.transform = `translate3d(${xPos}px, ${yPos}px, 0) scale(${mascotScale})`;
    }

    function dragEnd(e) {
        isDragging = false;
    }
    
    // Mascot click to inflate and explode
    let mascotScale = 1;
    let clickStartTime = 0;
    
    mascot.addEventListener('mousedown', () => {
        clickStartTime = Date.now();
    });
    
    mascot.addEventListener('touchstart', () => {
        clickStartTime = Date.now();
    }, {passive: true});

    mascot.addEventListener('click', (e) => {
        if (Date.now() - clickStartTime > 200) return; // Ignore drag
        
        mascotScale += 0.4;
        if (mascotScale > 2.5) {
            createParticles(e.clientX || mascot.getBoundingClientRect().left + 75, e.clientY || mascot.getBoundingClientRect().top + 75);
            mascotScale = 1;
        }
        setTranslate(xOffset, yOffset, mascot);
    });

    // Particle Explosion Effect
    function createParticles(x, y) {
        const colors = ['#ff00ff', '#00ffff', '#ffff00', '#00ff00', '#ff0000', '#4cc9f0', '#7209b7'];
        const container = document.getElementById('particles-container');
        
        for (let i = 0; i < 40; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            
            const color = colors[Math.floor(Math.random() * colors.length)];
            particle.style.backgroundColor = color;
            particle.style.boxShadow = `0 0 10px ${color}, 0 0 20px ${color}`;
            
            particle.style.left = `${x}px`;
            particle.style.top = `${y}px`;
            
            const angle = Math.random() * Math.PI * 2;
            const velocity = 80 + Math.random() * 200;
            const tx = Math.cos(angle) * velocity;
            const ty = Math.sin(angle) * velocity;
            
            particle.style.setProperty('--tx', `${tx}px`);
            particle.style.setProperty('--ty', `${ty}px`);
            
            container.appendChild(particle);
            
            setTimeout(() => {
                particle.remove();
            }, 800);
        }
    }
    
    // Custom Cursor Glow Effect
    const cursorGlow = document.getElementById('cursor-glow');
    document.addEventListener('mousemove', (e) => {
        if(cursorGlow) {
            cursorGlow.style.left = `${e.clientX}px`;
            cursorGlow.style.top = `${e.clientY}px`;
        }
    });

    // Helper function to download single image
    function downloadImage(url, filename) {
        fetch(url)
            .then(response => response.blob())
            .then(blob => {
                const link = document.createElement('a');
                link.href = URL.createObjectURL(blob);
                link.download = filename;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            })
            .catch(err => console.error('下載失敗:', err));
    }

    // Batch download logic
    const batchBtn = document.getElementById('batch-download-btn');
    
    function updateBatchBtnText() {
        if (!batchBtn) return;
        if (selectedStickers.size > 0) {
            batchBtn.innerHTML = `<i class="fa-solid fa-file-zipper"></i> 下載已選的 ${selectedStickers.size} 張貼圖`;
        } else {
            batchBtn.innerHTML = '<i class="fa-solid fa-file-zipper"></i> 批次下載全部貼圖';
        }
    }

    if (batchBtn) {
        batchBtn.addEventListener('click', async () => {
            batchBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> 打包下載中...';
            batchBtn.disabled = true;
            
            try {
                const zip = new JSZip();
                const folder = zip.folder("SXHS_Stickers");
                const promises = [];
                
                const itemsToDownload = selectedStickers.size > 0 ? Array.from(selectedStickers) : Array.from({length: 120}, (_, i) => i + 1);
                
                for (const i of itemsToDownload) {
                    const paddedNum = String(i).padStart(3, '0');
                    const fileName = `sticker${paddedNum}.png`;
                    const url = `sticker/${fileName}`;
                    
                    promises.push(
                        fetch(url)
                            .then(response => {
                                if(!response.ok) throw new Error("Network error");
                                return response.blob();
                            })
                            .then(blob => {
                                folder.file(fileName, blob);
                            })
                            .catch(e => console.error(`讀取失敗: ${fileName}`, e))
                    );
                }

                await Promise.all(promises);
                
                const content = await zip.generateAsync({type:"blob"});
                const zipName = selectedStickers.size > 0 ? "SXHS_Selected_Stickers.zip" : "SXHS_All_Stickers.zip";
                saveAs(content, zipName);
            } catch(e) {
                console.error("打包失敗:", e);
                alert("打包下載失敗，請稍後再試！");
            } finally {
                updateBatchBtnText();
                batchBtn.disabled = false;
            }
        });
    }

    // Lightbox Logic
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxClose = document.querySelector('.lightbox-close');

    function openLightbox(src) {
        if(!lightboxImg) return;
        lightboxImg.src = src;
        lightbox.classList.add('active');
    }

    if (lightboxClose) {
        lightboxClose.onclick = () => lightbox.classList.remove('active');
    }
    if (lightbox) {
        lightbox.onclick = (e) => {
            if (e.target === lightbox) lightbox.classList.remove('active');
        };
    }

    // Back to top Logic
    const backToTop = document.getElementById('back-to-top');
    if (backToTop) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 400) {
                backToTop.classList.add('show');
            } else {
                backToTop.classList.remove('show');
            }
        });
        backToTop.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
    }
});
