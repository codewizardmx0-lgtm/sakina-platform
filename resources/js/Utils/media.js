export const getArticleImage = (category = '', idx = 0, coverImage = null) => {
    if (coverImage && String(coverImage).trim() !== '') return coverImage;

    if (category.includes('القلق')) return '/images/art-breathing.jpg';
    if (category.includes('الاحتراق') || category.includes('الضغوط')) return '/images/art-burnout.jpg';
    if (category.includes('النوم')) return '/images/art-sleep.jpg';
    if (category.includes('المجتمعي') || category.includes('الدعم')) return '/images/art-support.jpg';
    if (category.includes('الصحة')) return '/images/art-counseling.jpg';

    const fallbacks = [
        '/images/art-breathing.jpg',
        '/images/art-burnout.jpg',
        '/images/art-sleep.jpg',
        '/images/art-counseling.jpg',
        '/images/art-support.jpg',
    ];
    return fallbacks[idx % fallbacks.length];
};

export const getSpecialistImage = (name = '', idx = 0, avatar = null) => {
    if (avatar && String(avatar).trim() !== '') return avatar;

    if (name.includes('ريم')) return '/images/sp-reem.jpg';
    if (name.includes('سارة')) return '/images/sp-sara.jpg';
    if (name.includes('خالد')) return '/images/sp-khalid.jpg';
    if (name.includes('أحمد')) return '/images/sp-ahmad.jpg';

    const fallbacks = ['/images/sp-ahmad.jpg', '/images/sp-sara.jpg', '/images/sp-khalid.jpg', '/images/sp-reem.jpg'];
    return fallbacks[idx % fallbacks.length];
};

export const getInitials = (name = '') => {
    const parts = name.trim().split(/\s+/);
    return parts.length >= 2 ? `${parts[0][0]} ${parts[1][0]}` : name.slice(0, 2);
};
