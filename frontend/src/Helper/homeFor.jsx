// Faqja ku shkon perdoruesi pas login-it, sipas rolit
export const homeFor = (user) => (user?.role === "secretary" ? "/secretary" : "/student");
