export interface Question {
    id: number;
    text: string;
    category: string;
    type?: 'rating' | 'text';
}

export const questions: Question[] = [
    {
        id: 1,
        text: "How would you rate the overall quality of our placement candidates?",
        category: "Quality",
        type: "rating"
    },
    {
        id: 2,
        text: "How well do our students demonstrate technical skills relevant to your industry?",
        category: "Technical Skills",
        type: "rating"
    },
    {
        id: 3,
        text: "How would you rate the communication skills of our students?",
        category: "Communication",
        type: "rating"
    },
    {
        id: 4,
        text: "How well prepared are our students for professional work environments?",
        category: "Professionalism",
        type: "rating"
    },
    {
        id: 5,
        text: "How likely are you to recruit from our institution again?",
        category: "Satisfaction",
        type: "rating"
    },
    {
        id: 6,
        text: "How would you rate the problem-solving abilities of our students?",
        category: "Problem Solving",
        type: "rating"
    },
    {
        id: 7,
        text: "How well do our students adapt to your company culture?",
        category: "Adaptability",
        type: "rating"
    },
    {
        id: 8,
        text: "How would you rate the teamwork capabilities of our students?",
        category: "Teamwork",
        type: "rating"
    },
    {
        id: 9,
        text: "Any suggestions or additional feedback you'd like to share with us?",
        category: "Suggestions",
        type: "text"
    }
];
