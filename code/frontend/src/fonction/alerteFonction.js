import api_service from "../api/api_service";

export const getNombreAlerteType = async (type, idStatut = 1, date_debut, date_fin) => {
    try {
        const response = await api_service.get(`/alerte/stats/${type}`, {
            params: { id_statut: idStatut, date_debut, date_fin }
        });
        return response.data.nombre;
    } catch (e) {
        console.log(e);
        return 0;
    }
};

export const getListeAlertePage = async (params = {}) => {
    try {
        const response = await api_service.get('/alerte/device/page', { params });
        return response.data;
    } catch (e) {
        console.log(e);
        return { items: [], total: 0, page: 1, page_size: params.page_size || 10, total_pages: 0 };
    }
};

export const getListeAlerteResoluePage = async (params = {}) => {
    try {
        const response = await api_service.get('/alerte/device/resolue/page', { params });
        return response.data;
    } catch (e) {
        console.log(e);
        return { items: [], total: 0, page: 1, page_size: params.page_size || 10, total_pages: 0 };
    }
};

export const getListeType = async()=>{
    try{
        const response = await api_service.get('/alerte/liste/type')
        return response.data
    }catch(e){
        console.log(e)
        return []
    }
};

export const getNombreAlerteNouvelle = async () => {
    try {
        const response = await api_service.get('/alerte/nombre/nouvelle');
        return response.data;
    } catch (e) {
        console.log(e);
        return null;
    }
};

export const get5AlertesRecents = async()=>{
    try {
        const response = await api_service.get('/alerte/five');
        return response.data;
    } catch (e) {
        console.log(e);
        return [];
    }
};

export const getNouvellesAlertes = async () => {
    try {
        const response = await api_service.get('/alerte/nouvelles');
        return response.data;
    } catch (e) {
        console.log(e);
        return [];
    }
};