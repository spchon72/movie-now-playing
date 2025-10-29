// API 설정
const API_KEY = '6f7e4444a75c19c213d455dcdb1a612c';
const API_BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

// DOM 요소들
const moviesGrid = document.getElementById('moviesGrid');
const loading = document.getElementById('loading');
const error = document.getElementById('error');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const categoryFilter = document.getElementById('categoryFilter');

// 전역 변수
let allMovies = [];
let filteredMovies = [];

// 페이지 로드 시 영화 데이터 가져오기
document.addEventListener('DOMContentLoaded', () => {
    loadMovies();
    
    // 스크롤 이벤트 리스너 추가
    window.addEventListener('scroll', handleScroll);
    
    // 검색 및 필터 이벤트 리스너 추가
    searchBtn.addEventListener('click', handleSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    });
    categoryFilter.addEventListener('change', handleFilter);
});

// 스크롤 이벤트 처리
function handleScroll() {
    const header = document.querySelector('.header');
    if (window.scrollY > 100) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
}

// 영화 데이터 로드
async function loadMovies() {
    try {
        showLoading();
        hideError();
        
        const response = await fetch(`${API_BASE_URL}/movie/now_playing?api_key=${API_KEY}&language=ko-KR&page=1`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        allMovies = data.results;
        filteredMovies = [...allMovies];
        displayMovies(filteredMovies);
        
    } catch (err) {
        console.error('영화 데이터를 불러오는 중 오류 발생:', err);
        showError();
    }
}

// 로딩 상태 표시
function showLoading() {
    loading.style.display = 'block';
    moviesGrid.innerHTML = '';
    hideError();
}

// 에러 상태 표시
function showError() {
    error.style.display = 'block';
    loading.style.display = 'none';
}

// 에러 상태 숨기기
function hideError() {
    error.style.display = 'none';
}

// 영화 카드 생성
function createMovieCard(movie) {
    const card = document.createElement('div');
    card.className = 'movie-card';
    
    // 포스터 이미지 URL 생성
    const posterUrl = movie.poster_path 
        ? `${IMAGE_BASE_URL}${movie.poster_path}`
        : 'https://via.placeholder.com/300x450/1a1a1a/ffffff?text=No+Image';
    
    // 개봉일 포맷팅
    const releaseDate = movie.release_date 
        ? new Date(movie.release_date).toLocaleDateString('ko-KR')
        : '개봉일 미정';
    
    // 평점 포맷팅
    const rating = movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A';
    
    // 성인 작품 확인 (디버깅용 로그)
    if (movie.adult) {
        console.log('성인 작품 발견:', movie.title, movie.adult);
    }
    
    card.innerHTML = `
        <div class="movie-poster-container">
            <img src="${posterUrl}" alt="${movie.title}" class="movie-poster" loading="lazy">
            <div class="movie-rating">★ ${rating}</div>
            ${movie.adult === true ? '<div class="adult-badge" aria-label="성인물">19</div>' : ''}
        </div>
        <div class="movie-info">
            <h3 class="movie-title">${movie.title}</h3>
            <p class="movie-overview">${movie.overview || '줄거리 정보가 없습니다.'}</p>
            <div class="movie-meta">
                <span class="release-date">${releaseDate}</span>
            </div>
        </div>
    `;
    
    // 카드 클릭 이벤트 (선택사항)
    card.addEventListener('click', () => {
        showMovieDetails(movie);
    });
    
    return card;
}

// 영화 목록 표시
function displayMovies(movies) {
    loading.style.display = 'none';
    moviesGrid.innerHTML = '';
    
    if (movies.length === 0) {
        moviesGrid.innerHTML = '<p style="text-align: center; color: #b3b3b3; grid-column: 1 / -1;">표시할 영화가 없습니다.</p>';
        return;
    }
    
    movies.forEach(movie => {
        const movieCard = createMovieCard(movie);
        moviesGrid.appendChild(movieCard);
    });
}

// 검색 기능
function handleSearch() {
    const searchTerm = searchInput.value.trim().toLowerCase();
    
    if (searchTerm === '') {
        filteredMovies = [...allMovies];
    } else {
        filteredMovies = allMovies.filter(movie => 
            movie.title.toLowerCase().includes(searchTerm) ||
            (movie.overview && movie.overview.toLowerCase().includes(searchTerm))
        );
    }
    
    // 현재 필터 적용
    applyCurrentFilter();
}

// 필터 기능
function handleFilter() {
    applyCurrentFilter();
}

// 현재 필터 적용
function applyCurrentFilter() {
    const filterValue = categoryFilter.value;
    let moviesToShow = [...filteredMovies];
    
    if (filterValue === 'adult') {
        moviesToShow = filteredMovies.filter(movie => movie.adult === true);
    } else if (filterValue === 'general') {
        moviesToShow = filteredMovies.filter(movie => movie.adult === false);
    }
    
    displayMovies(moviesToShow);
}

// 영화 상세 정보 모달 (선택사항)
function showMovieDetails(movie) {
    // 간단한 알림으로 영화 정보 표시
    const message = `
제목: ${movie.title}
개봉일: ${movie.release_date ? new Date(movie.release_date).toLocaleDateString('ko-KR') : '미정'}
평점: ${movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A'}
줄거리: ${movie.overview || '줄거리 정보가 없습니다.'}
    `;
    
    alert(message);
}

// 무한 스크롤 기능 (선택사항)
let currentPage = 1;
let isLoading = false;

async function loadMoreMovies() {
    if (isLoading) return;
    
    isLoading = true;
    currentPage++;
    
    try {
        const response = await fetch(`${API_BASE_URL}/movie/now_playing?api_key=${API_KEY}&language=ko-KR&page=${currentPage}`);
        const data = await response.json();
        
        data.results.forEach(movie => {
            const movieCard = createMovieCard(movie);
            moviesGrid.appendChild(movieCard);
        });
        
    } catch (err) {
        console.error('추가 영화 데이터를 불러오는 중 오류 발생:', err);
        currentPage--; // 실패 시 페이지 번호 되돌리기
    }
    
    isLoading = false;
}

// 스크롤 끝에 도달했을 때 더 많은 영화 로드
window.addEventListener('scroll', () => {
    if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 1000) {
        loadMoreMovies();
    }
});

// 이미지 로드 에러 처리
document.addEventListener('error', (e) => {
    if (e.target.tagName === 'IMG' && e.target.classList.contains('movie-poster')) {
        e.target.src = 'https://via.placeholder.com/300x450/1a1a1a/ffffff?text=No+Image';
    }
}, true);

// 키보드 접근성 개선
document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
        const focusedElement = document.activeElement;
        if (focusedElement.classList.contains('movie-card')) {
            focusedElement.click();
        }
    }
});

// 네트워크 상태 확인
window.addEventListener('online', () => {
    console.log('네트워크 연결이 복구되었습니다.');
});

window.addEventListener('offline', () => {
    console.log('네트워크 연결이 끊어졌습니다.');
    showError();
});
