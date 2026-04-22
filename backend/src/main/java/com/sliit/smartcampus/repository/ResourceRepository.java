package com.sliit.smartcampus.repository;

import com.sliit.smartcampus.domain.Resource;
import com.sliit.smartcampus.domain.ResourceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ResourceRepository extends JpaRepository<Resource, Long> {
    
    @Query("SELECT r FROM Resource r WHERE " +
           "(:search IS NULL OR LOWER(r.name) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(r.type) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(r.location) LIKE LOWER(CONCAT('%', :search, '%'))) AND " +
           "(:type IS NULL OR LOWER(r.type) = LOWER(:type)) AND " +
           "(:location IS NULL OR LOWER(r.location) LIKE LOWER(CONCAT('%', :location, '%'))) AND " +
           "(:minCapacity IS NULL OR r.capacity >= :minCapacity) AND " +
           "(:status IS NULL OR r.status = :status)")
    List<Resource> findByFilters(
            @Param("search") String search,
            @Param("type") String type,
            @Param("location") String location,
            @Param("minCapacity") Integer minCapacity,
            @Param("status") ResourceStatus status
    );
}
