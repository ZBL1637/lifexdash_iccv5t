/**
 * 灾难影响图表 - 展示1918年西班牙流感和两次世界大战对各国预期人口寿命的影响
 * 显示各国人口寿命曲线上的显著凹陷，直观展示现代性灾难的破坏力
 */

function createDisasterImpactChart() {
    const container = d3.select("#disaster-impact-chart");
    if (container.empty()) return;

    // 清空容器
    container.selectAll("*").remove();

    // 获取容器尺寸
    const containerNode = container.node();
    const containerWidth = containerNode.getBoundingClientRect().width;
    
    // 响应式尺寸设置
    const margin = { top: 80, right: 150, bottom: 80, left: 60 };
    const width = Math.max(600, containerWidth - 40) - margin.left - margin.right; // 最小宽度600px
    const height = Math.max(350, width * 0.45) - margin.top - margin.bottom; // 高度为宽度的45%，最小350px

    // 创建SVG
    const svg = container.append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
        .attr("viewBox", `0 0 ${width + margin.left + margin.right} ${height + margin.top + margin.bottom}`)
        .attr("preserveAspectRatio", "xMidYMid meet")
        .style("width", "100%")
        .style("height", "auto");

    const g = svg.append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    // 定义关键国家和数据
    const keyCountries = [
        { name: "美国", code: "USA", color: "#1f77b4" },
        { name: "英国", code: "GBR", color: "#ff7f0e" },
        { name: "法国", code: "FRA", color: "#2ca02c" },
        { name: "德国", code: "DEU", color: "#d62728" },
        { name: "意大利", code: "ITA", color: "#9467bd" },
        { name: "日本", code: "JPN", color: "#8c564b" }
    ];

    // 模拟数据 - 基于真实历史数据趋势
    const simulatedData = [
        // 美国数据
        { country: "美国", code: "USA", year: 1910, lifeExpectancy: 50.0 },
        { country: "美国", code: "USA", year: 1914, lifeExpectancy: 54.6 },
        { country: "美国", code: "USA", year: 1918, lifeExpectancy: 47.2 }, // 西班牙流感影响
        { country: "美国", code: "USA", year: 1920, lifeExpectancy: 54.1 },
        { country: "美国", code: "USA", year: 1930, lifeExpectancy: 59.7 },
        { country: "美国", code: "USA", year: 1940, lifeExpectancy: 63.2 },
        { country: "美国", code: "USA", year: 1942, lifeExpectancy: 64.5 }, // 二战期间相对稳定
        { country: "美国", code: "USA", year: 1945, lifeExpectancy: 65.6 },
        { country: "美国", code: "USA", year: 1950, lifeExpectancy: 68.2 },

        // 英国数据
        { country: "英国", code: "GBR", year: 1910, lifeExpectancy: 51.5 },
        { country: "英国", code: "GBR", year: 1914, lifeExpectancy: 53.2 },
        { country: "英国", code: "GBR", year: 1918, lifeExpectancy: 47.3 }, // 西班牙流感影响
        { country: "英国", code: "GBR", year: 1920, lifeExpectancy: 55.6 },
        { country: "英国", code: "GBR", year: 1930, lifeExpectancy: 60.8 },
        { country: "英国", code: "GBR", year: 1940, lifeExpectancy: 60.9 }, // 二战影响开始
        { country: "英国", code: "GBR", year: 1942, lifeExpectancy: 64.0 },
        { country: "英国", code: "GBR", year: 1945, lifeExpectancy: 65.8 },
        { country: "英国", code: "GBR", year: 1950, lifeExpectancy: 69.2 },

        // 法国数据
        { country: "法国", code: "FRA", year: 1910, lifeExpectancy: 45.7 },
        { country: "法国", code: "FRA", year: 1914, lifeExpectancy: 38.2 }, // 一战严重影响
        { country: "法国", code: "FRA", year: 1918, lifeExpectancy: 34.8 }, // 西班牙流感叠加影响
        { country: "法国", code: "FRA", year: 1920, lifeExpectancy: 52.4 },
        { country: "法国", code: "FRA", year: 1930, lifeExpectancy: 56.7 },
        { country: "法国", code: "FRA", year: 1940, lifeExpectancy: 49.6 }, // 二战占领期
        { country: "法国", code: "FRA", year: 1944, lifeExpectancy: 47.2 }, // 战争最严重时期
        { country: "法国", code: "FRA", year: 1945, lifeExpectancy: 54.9 },
        { country: "法国", code: "FRA", year: 1950, lifeExpectancy: 66.5 },

        // 德国数据
        { country: "德国", code: "DEU", year: 1910, lifeExpectancy: 47.4 },
        { country: "德国", code: "DEU", year: 1915, lifeExpectancy: 40.5 }, // 一战影响
        { country: "德国", code: "DEU", year: 1918, lifeExpectancy: 37.0 }, // 估算，战争和流感双重打击
        { country: "德国", code: "DEU", year: 1920, lifeExpectancy: 55.1 },
        { country: "德国", code: "DEU", year: 1930, lifeExpectancy: 59.9 },
        { country: "德国", code: "DEU", year: 1940, lifeExpectancy: 62.4 },
        { country: "德国", code: "DEU", year: 1943, lifeExpectancy: 57.0 }, // 二战后期严重影响
        { country: "德国", code: "DEU", year: 1945, lifeExpectancy: 53.8 },
        { country: "德国", code: "DEU", year: 1950, lifeExpectancy: 67.5 },

        // 意大利数据
        { country: "意大利", code: "ITA", year: 1910, lifeExpectancy: 46.9 },
        { country: "意大利", code: "ITA", year: 1914, lifeExpectancy: 49.9 },
        { country: "意大利", code: "ITA", year: 1918, lifeExpectancy: 25.8 }, // 西班牙流感严重影响
        { country: "意大利", code: "ITA", year: 1920, lifeExpectancy: 54.4 },
        { country: "意大利", code: "ITA", year: 1930, lifeExpectancy: 56.0 },
        { country: "意大利", code: "ITA", year: 1940, lifeExpectancy: 57.0 },
        { country: "意大利", code: "ITA", year: 1943, lifeExpectancy: 49.4 }, // 二战严重影响
        { country: "意大利", code: "ITA", year: 1945, lifeExpectancy: 54.9 },
        { country: "意大利", code: "ITA", year: 1950, lifeExpectancy: 66.0 },

        // 日本数据
        { country: "日本", code: "JPN", year: 1910, lifeExpectancy: 44.0 },
        { country: "日本", code: "JPN", year: 1915, lifeExpectancy: 40.9 },
        { country: "日本", code: "JPN", year: 1918, lifeExpectancy: 38.5 }, // 西班牙流感影响
        { country: "日本", code: "JPN", year: 1920, lifeExpectancy: 42.8 },
        { country: "日本", code: "JPN", year: 1930, lifeExpectancy: 46.9 },
        { country: "日本", code: "JPN", year: 1940, lifeExpectancy: 48.0 },
        { country: "日本", code: "JPN", year: 1945, lifeExpectancy: 30.5 }, // 二战严重影响
        { country: "日本", code: "JPN", year: 1950, lifeExpectancy: 61.0 }
    ];

    // 设置比例尺
    const xScale = d3.scaleLinear()
        .domain([1910, 1950])
        .range([0, width]);

    const yScale = d3.scaleLinear()
        .domain([20, 75])
        .range([height, 0]);

    // 创建线条生成器
    const line = d3.line()
        .x(d => xScale(d.year))
        .y(d => yScale(d.lifeExpectancy))
        .curve(d3.curveMonotoneX);

    // 添加网格线
    g.selectAll(".grid-line-x")
        .data(xScale.ticks(8))
        .enter().append("line")
        .attr("class", "grid-line-x")
        .attr("x1", d => xScale(d))
        .attr("x2", d => xScale(d))
        .attr("y1", 0)
        .attr("y2", height)
        .attr("stroke", "#e0e0e0")
        .attr("stroke-width", 0.5);

    g.selectAll(".grid-line-y")
        .data(yScale.ticks(6))
        .enter().append("line")
        .attr("class", "grid-line-y")
        .attr("x1", 0)
        .attr("x2", width)
        .attr("y1", d => yScale(d))
        .attr("y2", d => yScale(d))
        .attr("stroke", "#e0e0e0")
        .attr("stroke-width", 0.5);

    // 添加坐标轴
    g.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(xScale).tickFormat(d3.format("d")))
        .append("text")
        .attr("x", width / 2)
        .attr("y", 40)
        .attr("fill", "black")
        .style("text-anchor", "middle")
        .style("font-size", "12px")
        .text("年份");

    g.append("g")
        .call(d3.axisLeft(yScale))
        .append("text")
        .attr("transform", "rotate(-90)")
        .attr("y", -40)
        .attr("x", -height / 2)
        .attr("fill", "black")
        .style("text-anchor", "middle")
        .style("font-size", "12px")
        .text("预期人口寿命（年）");

    // 按国家分组数据
    const countryData = d3.group(simulatedData, d => d.country);

    // 绘制每个国家的线条
    keyCountries.forEach(country => {
        const data = countryData.get(country.name) || [];
        if (data.length === 0) return;

        // 绘制线条
        g.append("path")
            .datum(data)
            .attr("fill", "none")
            .attr("stroke", country.color)
            .attr("stroke-width", 2.5)
            .attr("d", line);

        // 添加数据点
        g.selectAll(`.point-${country.code}`)
            .data(data)
            .enter().append("circle")
            .attr("class", `point-${country.code}`)
            .attr("cx", d => xScale(d.year))
            .attr("cy", d => yScale(d.lifeExpectancy))
            .attr("r", 4)
            .attr("fill", country.color)
            .attr("stroke", "white")
            .attr("stroke-width", 1.5);
    });

    // 添加灾难标注
    const disasters = [
        { year: 1918, label: "1918年西班牙流感", color: "#d32f2f", yOffset: -10 },
        { year: 1914, label: "第一次世界大战", color: "#ff5722", yOffset: -30 },
        { year: 1939, label: "第二次世界大战", color: "#ff5722", yOffset: -10 }
    ];

    disasters.forEach(disaster => {
        // 添加垂直标注线
        g.append("line")
            .attr("x1", xScale(disaster.year))
            .attr("x2", xScale(disaster.year))
            .attr("y1", 0)
            .attr("y2", height)
            .attr("stroke", disaster.color)
            .attr("stroke-width", 2)
            .attr("stroke-dasharray", "5,5")
            .attr("opacity", 0.7);

        // 添加标注文字，使用不同的y偏移避免重叠
        g.append("text")
            .attr("x", xScale(disaster.year))
            .attr("y", disaster.yOffset)
            .attr("text-anchor", "middle")
            .attr("fill", disaster.color)
            .style("font-size", "10px")
            .style("font-weight", "bold")
            .text(disaster.label);
    });

    // 添加图例
    const legend = g.append("g")
        .attr("transform", `translate(${width + 10}, 20)`);

    keyCountries.forEach((country, i) => {
        const legendRow = legend.append("g")
            .attr("transform", `translate(0, ${i * 18})`);

        legendRow.append("line")
            .attr("x1", 0)
            .attr("x2", 15)
            .attr("stroke", country.color)
            .attr("stroke-width", 2.5);

        legendRow.append("text")
            .attr("x", 20)
            .attr("y", 0)
            .attr("dy", "0.35em")
            .style("font-size", "10px")
            .text(country.name);
    });

    // 添加标题
    svg.append("text")
        .attr("x", (width + margin.left + margin.right) / 2)
        .attr("y", 25)
        .attr("text-anchor", "middle")
        .style("font-size", "16px")
        .style("font-weight", "bold")
        .style("fill", "#333")
        .text("现代性灾难对各国预期人口寿命的冲击");

    // 添加副标题
    svg.append("text")
        .attr("x", (width + margin.left + margin.right) / 2)
        .attr("y", 45)
        .attr("text-anchor", "middle")
        .style("font-size", "12px")
        .style("fill", "#666")
        .text("1910-1950年：西班牙流感与两次世界大战的破坏力");
}

/**
 * 响应式图表调整
 */
function resizeDisasterChart() {
    const container = document.getElementById('disaster-impact-chart');
    if (container) {
        // 添加防抖处理，避免频繁重绘
        clearTimeout(window.disasterChartResizeTimeout);
        window.disasterChartResizeTimeout = setTimeout(() => {
            createDisasterImpactChart();
        }, 250);
    }
}

// 监听窗口大小变化
window.addEventListener('resize', resizeDisasterChart);

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { createDisasterImpactChart };
}
