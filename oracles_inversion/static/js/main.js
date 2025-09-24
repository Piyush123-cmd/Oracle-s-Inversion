// static/js/main.js

document.addEventListener('DOMContentLoaded', () => {
    // --- Get all elements ---
    const appSection = document.getElementById('app-section');
    const uploadScreen = document.getElementById('upload-screen');
    const analysisScreen = document.getElementById('analysis-screen');

    const redPillBtn = document.getElementById('red-pill');
    const bluePillBtn = document.getElementById('blue-pill');
    const resumeForm = document.getElementById('resume-form');
    const resumeFile = document.getElementById('resume-file');

    const loadingText = document.getElementById('loading-text');
    const resultsDiv = document.getElementById('results');
    const finalMessageContainer = document.getElementById('final-message-container');
    const finalMessage = document.getElementById('final-message');
    const scrollIndicator = document.querySelector('.scroll-indicator');

    const API_URL = '/analyze';

    // --- Event Listeners ---
    
    // CORRECTED: Red Pill now reveals the terminal and scrolls to it
    redPillBtn.addEventListener('click', () => {
        appSection.classList.remove('hidden');

        // THE BUGGY LINE THAT TRIED TO HIDE A NON-EXISTENT ELEMENT HAS BEEN REMOVED.
        
        // Smoothly scroll to the app section
        appSection.scrollIntoView({ behavior: 'smooth' });
    });

    bluePillBtn.addEventListener('click', () => {
        document.body.innerHTML = `<div class="terminal" style="margin: auto; animation: fadeIn 1s;"><p>> The bliss of ignorance. The system is grateful for your compliance. Session terminated.</p></div>`;
    });

    // Scroll indicator click
    if (scrollIndicator) {
        scrollIndicator.addEventListener('click', () => {
            document.getElementById('about-section').scrollIntoView({ behavior: 'smooth' });
        });
    }

    // Resume form submission logic (unchanged)
    resumeForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (resumeFile.files.length === 0) return;
        uploadScreen.classList.add('hidden');
        analysisScreen.classList.remove('hidden');
        const formData = new FormData();
        formData.append('resume', resumeFile.files[0]);
        typewriter(loadingText, "> Connecting to the Oracle... Deconstructing construct...", 50, async () => {
            try {
                const response = await fetch(API_URL, { method: 'POST', body: formData });
                loadingText.textContent = "> Analysis complete. Rendering Architect's blueprint...";
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unknown error');
                displayResults(data);
            } catch (error) {
                loadingText.textContent = `> Glitch in the Matrix: ${error.message}`;
                resultsDiv.innerHTML = `<p style="color: #F00;">Connection failed. Reload and try again.</p>`;
            }
        });
    });

    // --- Intersection Observer for scroll animations ---
    const animatedItems = document.querySelectorAll('.grid-item');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
            }
        });
    }, { threshold: 0.1 });

    animatedItems.forEach(item => {
        observer.observe(item);
    });

    // --- Helper Functions (pasted for completeness) ---
    function typewriter(element, text, speed = 50, callback) {
        let i = 0;
        element.innerHTML = "";
        function type() {
            if (i < text.length) {
                element.innerHTML += text.charAt(i);
                i++;
                setTimeout(type, speed);
            } else if (callback) {
                callback();
            }
        }
        type();
    }
    
    function displayResults(data) {
        resultsDiv.innerHTML = '';
        const createListSection = (title, items, className) => {
            if (!items || items.length === 0) return '';
            const listItems = items.map(item => `<li>${item}</li>`).join('');
            return `<div class="result-section ${className}"><h3>// ${title}</h3><ul>${listItems}</ul></div>`;
        };
        const createParagraphSection = (title, text, className) => {
            if (!text) return '';
            return `<div class="result-section ${className}"><h3>// ${title}</h3><p class="paragraph-result">${text}</p></div>`;
        };
        const createRatingSection = (rating) => {
            if (rating === undefined) return '';
            return `<div class="result-section rating"><h3>// CURRENT CONSTRUCT RATING</h3><p class="rating-text">${rating} / 10</p></div>`;
        };
        let analysisHtml = '';
        analysisHtml += createRatingSection(data.rating);
        analysisHtml += createListSection('WHAT\'S WRONG // System Vulnerabilities', data.whats_wrong, 'anomalies');
        analysisHtml += createListSection('WHAT CAN BE IMPROVED // Recommended Tactical Adjustments', data.improvements, 'inversions');
        analysisHtml += createParagraphSection('IMPACT // Perception Post-Inversion', data.impact_after_changes, 'keystones');
        analysisHtml += createParagraphSection('SELECTION PROBABILITY // Affecting the Outcome', data.selection_effect, 'keystones');
        analysisHtml += createParagraphSection('THE ADVANTAGE // Escaping the Matrix', data.matrix_advantage, 'final-advantage');
        resultsDiv.innerHTML = analysisHtml;
        finalMessageContainer.classList.remove('hidden');
        const tenetMessage = "What's happened, happened. This is not an excuse to do nothing. The path is clear. > Welcome to the real world.";
        typewriter(finalMessage, tenetMessage, 60);
    }
});