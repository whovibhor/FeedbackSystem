export interface UserInfo {
    firstName: string;
    lastName: string;
    organizationName: string;
    organisationHQ: string;
    email: string;
    designation: string;
    countryCode: string;
    phoneNumber: string;
}

export interface Answer {
    questionId: number;
    rating: number;
    textResponse?: string;
}

export interface FeedbackSession {
    id: string;
    userInfo: UserInfo;
    answers: Answer[];
    submittedAt: string;
}

export interface FeedbackStats {
    totalResponses: number;
    averageRatingByQuestion: { questionId: number; questionText: string; category: string; average: number; count: number }[];
    overallAverage: number;
    responsesByDate: { date: string; count: number }[];
}
