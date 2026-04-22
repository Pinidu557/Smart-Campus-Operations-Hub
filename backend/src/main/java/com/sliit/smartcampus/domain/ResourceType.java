package com.sliit.smartcampus.domain;

public enum ResourceType {
    LECTURE_HALL("Lecture Hall"),
    LAB("Computer Lab"),
    MEETING_ROOM("Meeting Room"),
    AUDITORIUM("Auditorium"),
    LIBRARY("Library"),
    SPORTS_FACILITY("Sports Facility"),
    EQUIPMENT("Equipment"),
    CLASSROOM("Classroom"),
    SEMINAR_ROOM("Seminar Room"),
    WORKSHOP("Workshop");

    private final String displayName;

    ResourceType(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}
