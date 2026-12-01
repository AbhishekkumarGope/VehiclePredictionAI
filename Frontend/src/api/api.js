
import axios from "axios";


// ==========================================
// BACKEND BASE URL
// ==========================================

const BASE_URL = "http://127.0.0.1:8000";


// ==========================================
// AXIOS INSTANCE
// ==========================================

const api = axios.create({

    baseURL: BASE_URL,

    timeout: 60000,

});


// ==========================================
// BACKEND HEALTH CHECK
// ==========================================

export const checkHealth = async () => {

    const response = await api.get(
        "/api/health"
    );

    return response.data;

};


// ==========================================
// MODEL STATUS
// ==========================================

export const getModelStatus = async () => {

    const response = await api.get(
        "/api/models"
    );

    return response.data;

};


// ==========================================
// YOLO DETECTOR STATUS
// ==========================================

export const getDetectorStatus = async () => {

    const response = await api.get(
        "/api/detector"
    );

    return response.data;

};


// ==========================================
// VEHICLE PREDICTION
// ==========================================

export const predictVehicle = async (
    imageFile
) => {

    const formData = new FormData();

    formData.append(
        "file",
        imageFile
    );

    const response = await api.post(
        "/api/predict",
        formData
    );

    return response.data;

};


// ==========================================
// EXPORT AXIOS INSTANCE
// ==========================================

export default api;
