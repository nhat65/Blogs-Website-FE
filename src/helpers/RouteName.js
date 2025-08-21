export const RouteIndex = '/'
export const RouteSignIn = '/sign-in'
export const RouteSignUp = '/sign-up'
export const RouteProfile = '/profile'
export const RouteCategoryDetails = '/tags'
export const RouteAddCategory = '/tags/create'
export const RouteProfileSetup = '/profile-setup';
export const RouteEditCategory = (category_id) => {
    if (category_id) {
        return `/category/edit/${category_id}`
    } else {
        return `/category/edit/:category_id`    
    }
}

export const RouteBlog = '/blog'
export const RouteBlogAdd = '/blog/add'
export const RouteBlogEdit = (blogid) => {
    if (blogid) {
        return `/blog/edit/${blogid}`
    } else {
        return `/blog/edit/:blogid`
    }
}


export const RouteBlogDetails = (tagSlug, postSlug) => {
    if (!tagSlug || !postSlug) {
        return '/post/:tagSlug/:postSlug'
    } else {
        return `/post/${tagSlug}/${postSlug}`
    }
}


export const RouteBlogByCategory = (slug) => {
    if (!slug) {
        return '/post/tag/:slug'
    } else {
        return `/post/tag/${slug}`
    }
}



export const RouteSearch = (q) => {
    if (q) {
        return `/search?q=${q}`
    } else {
        return `/search`
    }
}


export const RouteCommentDetails = '/comments'
export const RouteUser = '/users'
export const RouteAddUser = '/user/add'
export const RouteReport = '/reports'
export const RouteAppeal = '/appeals'
export const RouteAppealAccount = 'appeal-account-lock'