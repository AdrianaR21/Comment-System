// Function to show notification
        function showNotification(message, isError = false) {
            const notification = document.getElementById('notification');
            notification.textContent = message;
            notification.className = 'notification' + (isError ? ' error' : '');
            notification.classList.add('show');
            
            setTimeout(() => {
                notification.classList.remove('show');
            }, 3000);
        }
        
        // Function to load comments from localStorage
        function loadComments() {
            const commentsList = document.getElementById('commentsList');
            const commentCount = document.getElementById('commentCount');
            const comments = JSON.parse(localStorage.getItem('comments')) || [];
            
            commentCount.textContent = comments.length;
            
            if (comments.length === 0) {
                commentsList.innerHTML = '<div class="ska komente">Behu i pari qe komenton!</div>';
                return;
            }
            
            commentsList.innerHTML = '';
            
            // Display comments in reverse order (newest first)
            comments.reverse().forEach(comment => {
                const commentElement = document.createElement('div');
                commentElement.className = 'comment';
                
                const commentDate = new Date(comment.timestamp).toLocaleString();
                
                commentElement.innerHTML = `
                    <div class="comment-header">
                        <span class="comment-author">${escapeHtml(comment.name)}</span>
                        <span class="comment-date">${commentDate}</span>
                    </div>
                    <div class="comment-text">${escapeHtml(comment.text)}</div>
                `;
                
                commentsList.appendChild(commentElement);
            });
        }
        
        // Function to escape HTML to prevent XSS
        function escapeHtml(text) {
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        }
        
        // Function to save a new comment
        function saveComment(name, text) {
            const comments = JSON.parse(localStorage.getItem('comments')) || [];
            
            const newComment = {
                name: name,
                text: text,
                timestamp: new Date().toISOString()
            };
            
            comments.push(newComment);
            localStorage.setItem('comments', JSON.stringify(comments));
            
            // Reload comments to display the new one
            loadComments();
            
            showNotification('Komenti u shtua me sukses!');
        }
        
        // Function to export comments to a file
        function exportComments() {
            const comments = JSON.parse(localStorage.getItem('comments')) || [];
            
            if (comments.length === 0) {
                showNotification('Asnje koment i eksportuar!', true);
                return;
            }
            
            const dataStr = JSON.stringify(comments, null, 2);
            const dataBlob = new Blob([dataStr], {type: 'application/json'});
            
            // Create a download link
            const link = document.createElement('a');
            link.href = URL.createObjectURL(dataBlob);
            link.download = 'comments_' + new Date().toISOString().split('T')[0] + '.json';
            link.click();
            
            showNotification('Komentet u eksportuan me sukses!');
        }
        
        // Function to import comments from a file
        function importComments(file) {
            const reader = new FileReader();
            
            reader.onload = function(e) {
                try {
                    const importedComments = JSON.parse(e.target.result);
                    
                    if (!Array.isArray(importedComments)) {
                        throw new Error('Format jo i duhur skedari');
                    }
                    
                    // Validate each comment
                    for (let comment of importedComments) {
                        if (!comment.name || !comment.text || !comment.timestamp) {
                            throw new Error('Format jo i duhur komenti');
                        }
                    }
                    
                    // Merge with existing comments, avoiding duplicates
                    const existingComments = JSON.parse(localStorage.getItem('comments')) || [];
                    const combinedComments = [...existingComments];
                    
                    for (let newComment of importedComments) {
                        // Check if comment already exists (based on name, text, and timestamp)
                        const exists = combinedComments.some(comment => 
                            comment.name === newComment.name && 
                            comment.text === newComment.text && 
                            comment.timestamp === newComment.timestamp
                        );
                        
                        if (!exists) {
                            combinedComments.push(newComment);
                        }
                    }
                    
                    localStorage.setItem('comments', JSON.stringify(combinedComments));
                    loadComments();
                    
                    showNotification('Komentet u importua n me sukses!');
                } catch (error) {
                    showNotification('Gabim: ' + error.message, true);
                }
            };
            
            reader.readAsText(file);
        }
        
        // Function to clear all comments
        function clearComments() {
            if (confirm('Je i/e sigurte qe do ti fshish komentet.Ky veprim nuk kthehet pas.')) {
                localStorage.removeItem('comments');
                loadComments();
                showNotification('Komentet u fshine te gjitha!');
            }
        }
        
        // Handle form submission
        document.getElementById('commentForm').addEventListener('submit', function(e) {
            e.preventDefault();
            
            const nameInput = document.getElementById('name');
            const commentInput = document.getElementById('comment');
            
            const name = nameInput.value.trim();
            const comment = commentInput.value.trim();
            
            // Basic validation
            if (!name || !comment) {
                showNotification('Te lutem ploteso te gjitha fushat', true);
                return;
            }
            
            // Save the comment
            saveComment(name, comment);
            
            // Reset the form
            nameInput.value = '';
            commentInput.value = '';
        });
        
        // Set up event listeners for buttons
        document.getElementById('exportBtn').addEventListener('click', exportComments);
        
        document.getElementById('importBtn').addEventListener('click', function() {
            document.getElementById('fileInput').click();
        });
        
        document.getElementById('fileInput').addEventListener('change', function(e) {
            if (e.target.files.length > 0) {
                importComments(e.target.files[0]);
                // Reset the file input
                e.target.value = '';
            }
        });
        
        document.getElementById('clearBtn').addEventListener('click', clearComments);
        
        // Load comments when the page loads
        document.addEventListener('DOMContentLoaded', loadComments);