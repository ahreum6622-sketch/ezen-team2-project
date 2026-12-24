// public/home/assets 안의 파일 주소를 만들어 줍니다. 예: asset('images/pog/faker.webp')
export const asset = (path) => `${import.meta.env.BASE_URL}home/assets/${path}`;
export const page = (path) => `${import.meta.env.BASE_URL}home/pages/${path}`;
