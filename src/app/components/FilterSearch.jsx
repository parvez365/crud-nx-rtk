import React from 'react'

const FilterSearch = ({ search, status, setSearch, setStatus }) => {
  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative">
        <input
          id="search"
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent peer"
        />
        <label
          htmlFor="search"
          className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 transition-all duration-200 ease-linear pointer-events-none peer-placeholder-shown:text-base peer-focus:text-sm peer-focus:-top-0 peer-focus:left-4 peer-focus:bg-white peer-focus:px-2 peer-focus:text-gray-600"
        >
          Search todos
        </label>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        {["all", "completed", "pending"].map((filter) => (
          <button
            key={filter}
            onClick={() => setStatus(filter)}
            className={`px-4 py-2 border rounded 
              ${status === filter ? 
                "bg-purple-500 text-white border-purple-500" : 
                "bg-white text-gray-700 border-gray-300 hover:bg-gray-50 cursor-pointer"
              }`}
          >
            {filter.charAt(0).toUpperCase() + filter.slice(1)}
          </button>
        ))}
      </div>
    </div>
  )
}

export default FilterSearch