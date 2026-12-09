const imageBaseUrl = (
  process.env.REACT_APP_API_URL || "https://parampara-and-palms.onrender.com"
).replace(/\/+$/, "");

export const getMenuPhoto = (food) => {
  const image = food && typeof food.image === "string" ? food.image.trim() : "";

  if (!image) return "/images/cand1.jpg";
  if (/^https?:\/\//i.test(image)) return image;

  return `${imageBaseUrl}/${image.replace(/^\/+/, "")}`;
};
