cmake_minimum_required(VERSION 3.16)
project(OptiFluxCore LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

add_executable(optiflux_bench src/benchmark.cpp)
target_include_directories(optiflux_bench PRIVATE ${CMAKE_CURRENT_SOURCE_DIR}/include)
target_link_libraries(optiflux_bench PRIVATE pthread)
if(UNIX AND NOT APPLE)
  target_link_libraries(optiflux_bench PRIVATE rt)
endif()
