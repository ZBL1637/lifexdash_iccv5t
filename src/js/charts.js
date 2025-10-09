/**
 * 图表绘制模块
 * 负责创建各种数据可视化图表
 */

/**
 * 创建第一章的英国历史数据图表
 * @param {HTMLElement} container - 图表容器
 * @param {Array} data - 英国历史数据
 */
function createChapter1Chart(container, data) {
    // 清空容器
    d3.select(container).selectAll("*").remove();
    
    // 扩大底部与左侧边距，避免轴标签与标注重叠并保证完整显示
    const margin = {top: 20, right: 30, bottom: 90, left: 60};
    const width = container.clientWidth - margin.left - margin.right;
    const height = 400 - margin.top - margin.bottom;
    
    const svg = d3.select(container)
        .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom);
    
    const g = svg.append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);
    
    // 过滤1543-1800年的数据
    const filteredData = data.filter(d => d.Year >= 1543 && d.Year <= 1800);
    
    // 创建比例尺
    const xScale = d3.scaleLinear()
        .domain(d3.extent(filteredData, d => d.Year))
        .range([0, width]);
    
    // 根据数据动态设置Y轴范围，并留出缓冲
    const yMin = d3.min(filteredData, d => d['Period life expectancy at birth']);
    const yMax = d3.max(filteredData, d => d['Period life expectancy at birth']);
    const yScale = d3.scaleLinear()
        .domain([Math.max(20, yMin - 2), yMax + 2])
        .range([height, 0]);
    
    // 创建线条生成器
    const line = d3.line()
        .x(d => xScale(d.Year))
        .y(d => yScale(d['Period life expectancy at birth']))
        .curve(d3.curveMonotoneX);
    
    // 添加坐标轴
    g.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(xScale).tickFormat(d3.format("d")));
    
    g.append("g")
        .call(d3.axisLeft(yScale));
    
    // 添加轴标签
    g.append("text")
        .attr("transform", "rotate(-90)")
        .attr("y", 0 - margin.left)
        .attr("x", 0 - (height / 2))
        .attr("dy", "1em")
        .style("text-anchor", "middle")
        .style("font-size", "12px")
        .style("fill", "#B87333")
        .text("预期人口寿命（岁）");
    
    g.append("text")
        .attr("transform", `translate(${width / 2}, ${height + 40})`)
        .style("text-anchor", "middle")
        .style("font-size", "12px")
        .style("fill", "#B87333")
        .text("年份");
    
    // 添加网格线
    g.append("g")
        .attr("class", "grid")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(xScale)
            .tickSize(-height)
            .tickFormat("")
        )
        .style("stroke-dasharray", "3,3")
        .style("opacity", 0.3);
    
    g.append("g")
        .attr("class", "grid")
        .call(d3.axisLeft(yScale)
            .tickSize(-width)
            .tickFormat("")
        )
        .style("stroke-dasharray", "3,3")
        .style("opacity", 0.3);
    
    // 添加主线条
    const path = g.append("path")
        .datum(filteredData)
        .attr("fill", "none")
        .attr("stroke", "#e74c3c")
        .attr("stroke-width", 3)
        .attr("d", line);
    
    // 添加数据点
    g.selectAll(".dot")
        .data(filteredData)
        .enter().append("circle")
        .attr("class", "dot")
        .attr("cx", d => xScale(d.Year))
        .attr("cy", d => yScale(d['Period life expectancy at birth']))
        .attr("r", 3)
        .attr("fill", "#A0522D")
        .on("mouseover", function(event, d) {
            showTooltip(event, `${d.Year}年: ${d['Period life expectancy at birth'].toFixed(1)}岁`);
        })
        .on("mouseout", hideTooltip);
    
    // 标记重要事件
    const events = [
        {year: 1558, event: "流感大流行"},
        {year: 1665, event: "伦敦大瘟疫"},
        {year: 1728, event: "严重饥荒"}
    ];
    
    events.forEach(event => {
        const eventData = filteredData.find(d => Math.abs(d.Year - event.year) <= 2);
        if (eventData) {
            const value = eventData['Period life expectancy at birth'];
            const x = xScale(eventData.Year);
            const y = yScale(value);

            // 事件数据点标记
            g.append("circle")
                .attr("cx", x)
                .attr("cy", y)
                .attr("r", 6)
                .attr("fill", "#C8102E")
                .attr("stroke", "#fff")
                .attr("stroke-width", 2)
                .attr("class", "event-marker")
                .on("mouseover", function(evt) {
                    showTooltip(evt, `${eventData.Year}年 ${event.event}: ${value.toFixed(1)}岁`);
                })
                .on("mouseout", hideTooltip);

            // 在数据点下方添加文本标注（事件名称与数值）
            g.append("text")
                .attr("x", x)
                .attr("y", y + 16)
                .attr("text-anchor", "middle")
                .attr("font-size", "11px")
                .attr("fill", "#000000")
                .text(`${event.event} `);
        }
    });
}

/**
 * 创建第二章的双Y轴图表
 * @param {HTMLElement} container - 图表容器
 * @param {Array} data - 数据
 */
function createChapter2Chart(container, data) {
    // 清空容器
    d3.select(container).selectAll("*").remove();
    
    const margin = {top: 20, right: 60, bottom: 40, left: 60};
    const width = container.clientWidth - margin.left - margin.right;
    const height = 400 - margin.top - margin.bottom;
    
    const svg = d3.select(container)
        .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom);
    
    const g = svg.append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);
    
    // 过滤1800-1900年的数据
    const filteredData = data.filter(d => d.Year >= 1800 && d.Year <= 1900);
    
    // 创建比例尺
    const xScale = d3.scaleLinear()
        .domain([1800, 1900])
        .range([0, width]);
    
    const yScale1 = d3.scaleLinear()
        .domain([35, 55])
        .range([height, 0]);
    
    const yScale2 = d3.scaleLinear()
        .domain([0, 100])
        .range([height, 0]);
    
    // 创建线条生成器
    const line1 = d3.line()
        .x(d => xScale(d.Year))
        .y(d => yScale1(d['Period life expectancy at birth']))
        .curve(d3.curveMonotoneX);
    
    // 模拟工业化指标数据
    const industrialData = filteredData.map(d => ({
        Year: d.Year,
        industrial: Math.min(100, Math.max(0, (d.Year - 1800) * 0.8 + Math.random() * 10))
    }));
    
    const line2 = d3.line()
        .x(d => xScale(d.Year))
        .y(d => yScale2(d.industrial))
        .curve(d3.curveMonotoneX);
    
    // 添加坐标轴
    g.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(xScale).tickFormat(d3.format("d")));
    
    g.append("g")
        .call(d3.axisLeft(yScale1))
        .style("color", "#B87333");
    
    g.append("g")
        .attr("transform", `translate(${width},0)`)
        .call(d3.axisRight(yScale2))
        .style("color", "#556B2F");
    
    // 添加轴标签
    g.append("text")
        .attr("transform", "rotate(-90)")
        .attr("y", 0 - margin.left)
        .attr("x", 0 - (height / 2))
        .attr("dy", "1em")
        .style("text-anchor", "middle")
        .style("font-size", "12px")
        .style("fill", "#B87333")
        .text("预期人口寿命（岁）");
    
    g.append("text")
        .attr("transform", "rotate(90)")
        .attr("y", 0 - width - margin.right)
        .attr("x", height / 2)
        .attr("dy", "1em")
        .style("text-anchor", "middle")
        .style("font-size", "12px")
        .style("fill", "#556B2F")
        .text("工业化指数");
    
    // 添加线条
    g.append("path")
        .datum(filteredData)
        .attr("fill", "none")
        .attr("stroke", "#e74c3c")
        .attr("stroke-width", 3)
        .attr("d", line1);
    
    g.append("path")
        .datum(industrialData)
        .attr("fill", "none")
        .attr("stroke", "#556B2F")
        .attr("stroke-width", 3)
        .attr("stroke-dasharray", "5,5")
        .attr("d", line2);
    
    // 添加图例
    const legend = g.append("g")
        .attr("transform", `translate(${width - 150}, 20)`);
    
    const legendData = [
        {label: '预期人口寿命', color: '#B87333', dash: false},
        {label: '工业化指数', color: '#556B2F', dash: true}
    ];
    
    legendData.forEach((item, i) => {
        const legendItem = legend.append("g")
            .attr("transform", `translate(0, ${i * 20})`);
        
        legendItem.append("line")
            .attr("x1", 0)
            .attr("x2", 20)
            .attr("y1", 0)
            .attr("y2", 0)
            .attr("stroke", item.color)
            .attr("stroke-width", 3)
            .attr("stroke-dasharray", item.dash ? "5,5" : "none");
        
        legendItem.append("text")
            .attr("x", 25)
            .attr("y", 0)
            .attr("dy", "0.35em")
            .attr("font-size", "11px")
            .attr("fill", "#4E443B")
            .text(item.label);
    });
}

/**
 * 创建第三章的对比条形图
 * @param {HTMLElement} container - 图表容器
 * @param {Array} data - 数据
 */
function createChapter3BarChart(container, data) {
    // 清空容器
    d3.select(container).selectAll("*").remove();
    
    const margin = {top: 20, right: 30, bottom: 60, left: 60};
    const width = container.clientWidth - margin.left - margin.right;
    const height = 300 - margin.top - margin.bottom;
    
    const svg = d3.select(container)
        .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom);
    
    const g = svg.append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);
    
    // 1949年各国数据（模拟）
    const countries1949 = [
        {country: '中国', value: 36, color: '#C8102E'},
        {country: '美国', value: 68, color: '#B87333'},
        {country: '英国', value: 69, color: '#B87333'},
        {country: '印度', value: 32, color: '#B87333'},
        {country: '世界平均', value: 46, color: '#A0522D'}
    ];
    
    // 创建比例尺
    const xScale = d3.scaleBand()
        .domain(countries1949.map(d => d.country))
        .range([0, width])
        .padding(0.2);
    
    const yScale = d3.scaleLinear()
        .domain([0, 75])
        .range([height, 0]);
    
    // 添加坐标轴
    g.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(xScale))
        .selectAll("text")
        .style("font-size", "12px")
        .style("fill", "#4E443B");
    
    g.append("g")
        .call(d3.axisLeft(yScale));
    
    // 添加轴标签
    g.append("text")
        .attr("transform", "rotate(-90)")
        .attr("y", 0 - margin.left)
        .attr("x", 0 - (height / 2))
        .attr("dy", "1em")
        .style("text-anchor", "middle")
        .style("font-size", "12px")
        .style("fill", "#4E443B")
        .text("预期人口寿命（岁）");
    
    // 添加条形图
    g.selectAll(".bar")
        .data(countries1949)
        .enter().append("rect")
        .attr("class", "bar")
        .attr("x", d => xScale(d.country))
        .attr("width", xScale.bandwidth())
        .attr("y", height)
        .attr("height", 0)
        .attr("fill", d => d.color)
        .transition()
        .duration(1000)
        .delay((d, i) => i * 200)
        .attr("y", d => yScale(d.value))
        .attr("height", d => height - yScale(d.value));
    
    // 添加数值标签
    g.selectAll(".label")
        .data(countries1949)
        .enter().append("text")
        .attr("class", "label")
        .attr("x", d => xScale(d.country) + xScale.bandwidth() / 2)
        .attr("y", d => yScale(d.value) - 5)
        .attr("text-anchor", "middle")
        .style("font-size", "12px")
        .style("font-weight", "bold")
        .style("fill", "#4E443B")
        .style("opacity", 0)
        .text(d => d.value + "岁")
        .transition()
        .duration(500)
        .delay((d, i) => i * 200 + 1000)
        .style("opacity", 1);
}

/**
 * 创建第三章的加速对比图表
 * @param {HTMLElement} container - 图表容器
 * @param {Array} data - 数据
 */
function createAccelerationChart(container, data) {
    // 清空容器
    d3.select(container).selectAll("*").remove();
    
    const containerWidth = container.clientWidth;
    const chartWidth = (containerWidth - 60) / 2;
    const margin = {top: 20, right: 20, bottom: 40, left: 50};
    const width = chartWidth - margin.left - margin.right;
    const height = 300 - margin.top - margin.bottom;
    
    // 创建两个并排的SVG
    const svg1 = d3.select(container)
        .append("div")
        .style("display", "inline-block")
        .style("width", chartWidth + "px")
        .append("svg")
        .attr("width", chartWidth)
        .attr("height", 300);
    
    const svg2 = d3.select(container)
        .append("div")
        .style("display", "inline-block")
        .style("width", chartWidth + "px")
        .append("svg")
        .attr("width", chartWidth)
        .attr("height", 300);
    
    const g1 = svg1.append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);
    
    const g2 = svg2.append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);
    
    // 英国工业革命数据（1800-1850）
    const ukData = data.filter(d => d.Year >= 1800 && d.Year <= 1850);
    
    // 中国健康革命数据（1949-1979）- 模拟数据
    const chinaData = [];
    for (let year = 1949; year <= 1979; year++) {
        chinaData.push({
            Year: year,
            'Period life expectancy at birth': 36 + (year - 1949) * 0.863
        });
    }
    
    // 创建比例尺
    const xScale1 = d3.scaleLinear()
        .domain([1800, 1850])
        .range([0, width]);
    
    const xScale2 = d3.scaleLinear()
        .domain([1949, 1979])
        .range([0, width]);
    
    const yScale = d3.scaleLinear()
        .domain([30, 70])
        .range([height, 0]);
    
    // 创建线条生成器
    const line1 = d3.line()
        .x(d => xScale1(d.Year))
        .y(d => yScale(d['Period life expectancy at birth']))
        .curve(d3.curveMonotoneX);
    
    const line2 = d3.line()
        .x(d => xScale2(d.Year))
        .y(d => yScale(d['Period life expectancy at birth']))
        .curve(d3.curveMonotoneX);
    
    // 添加标题
    svg1.append("text")
        .attr("x", chartWidth / 2)
        .attr("y", 15)
        .attr("text-anchor", "middle")
        .style("font-size", "14px")
        .style("font-weight", "bold")
        .style("fill", "#4E443B")
        .text("英国工业革命");
    
    svg2.append("text")
        .attr("x", chartWidth / 2)
        .attr("y", 15)
        .attr("text-anchor", "middle")
        .style("font-size", "14px")
        .style("font-weight", "bold")
        .style("fill", "#4E443B")
        .text("中国健康革命");
    
    // 添加坐标轴
    g1.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(xScale1).tickFormat(d3.format("d")));
    
    g1.append("g")
        .call(d3.axisLeft(yScale));
    
    g2.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(xScale2).tickFormat(d3.format("d")));
    
    g2.append("g")
        .call(d3.axisLeft(yScale));
    
    // 添加线条
    g1.append("path")
        .datum(ukData)
        .attr("fill", "none")
        .attr("stroke", "#B87333")
        .attr("stroke-width", 3)
        .attr("d", line1);
    
    g2.append("path")
        .datum(chinaData)
        .attr("fill", "none")
        .attr("stroke", "#C8102E")
        .attr("stroke-width", 3)
        .attr("d", line2);
    
    // 添加增长率标签
    svg1.append("text")
        .attr("x", chartWidth / 2)
        .attr("y", 280)
        .attr("text-anchor", "middle")
        .style("font-size", "16px")
        .style("font-weight", "bold")
        .style("fill", "#B87333")
        .text("年均增长：0.055年");
    
    svg2.append("text")
        .attr("x", chartWidth / 2)
        .attr("y", 280)
        .attr("text-anchor", "middle")
        .style("font-size", "16px")
        .style("font-weight", "bold")
        .style("fill", "#C8102E")
        .text("年均增长：0.863年");
}

/**
 * 创建第四章的世界地图
 * @param {HTMLElement} container - 图表容器
 * @param {Array} data - 数据
 */
function createWorldMap(container, data) {
    // 由于没有地图数据文件，这里创建一个简化的可视化
    d3.select(container).selectAll("*").remove();
    
    const width = container.clientWidth;
    const height = 400;
    
    const svg = d3.select(container)
        .append("svg")
        .attr("width", width)
        .attr("height", height);
    
    // 创建时间滑块
    const sliderContainer = d3.select(container.parentNode)
        .insert("div", ":first-child")
        .attr("class", "slider-container")
        .style("text-align", "center")
        .style("margin-bottom", "20px");
    
    sliderContainer.append("label")
        .text("年份: ")
        .style("font-weight", "bold")
        .style("margin-right", "10px");
    
    sliderContainer.append("span")
        .attr("id", "current-year")
        .style("font-weight", "bold")
        .style("margin-right", "10px")
        .text("1980");
    
    sliderContainer.append("input")
        .attr("type", "range")
        .attr("id", "time-slider")
        .attr("min", 1980)
        .attr("max", 2012)
        .attr("value", 1980)
        .attr("step", 1)
        .style("width", "300px")
        .on("input", function() {
            const year = +this.value;
            d3.select("#current-year").text(year);
            updateMapVisualization(year);
        });
    
    // 创建简化的地图可视化
    const mapData = [
        {name: "中国", x: width * 0.7, y: height * 0.4, baseLife: 67, growth: 0.3},
        {name: "美国", x: width * 0.2, y: height * 0.3, baseLife: 73, growth: 0.1},
        {name: "欧洲", x: width * 0.45, y: height * 0.25, baseLife: 75, growth: 0.08},
        {name: "日本", x: width * 0.8, y: height * 0.35, baseLife: 78, growth: 0.05},
        {name: "印度", x: width * 0.65, y: height * 0.5, baseLife: 54, growth: 0.4},
        {name: "非洲", x: width * 0.5, y: height * 0.7, baseLife: 48, growth: 0.5}
    ];
    
    const circles = svg.selectAll(".country-circle")
        .data(mapData)
        .enter().append("circle")
        .attr("class", "country-circle")
        .attr("cx", d => d.x)
        .attr("cy", d => d.y)
        .attr("r", 20)
        .attr("fill", "#B87333")
        .attr("stroke", "#fff")
        .attr("stroke-width", 2)
        .on("mouseover", function(event, d) {
            const year = +d3.select("#time-slider").property("value");
            const currentLife = d.baseLife + (year - 1980) * d.growth;
            showTooltip(event, `${d.name}: ${currentLife.toFixed(1)}岁`);
        })
        .on("mouseout", hideTooltip);
    
    // 添加国家标签
    svg.selectAll(".country-label")
        .data(mapData)
        .enter().append("text")
        .attr("class", "country-label")
        .attr("x", d => d.x)
        .attr("y", d => d.y + 35)
        .attr("text-anchor", "middle")
        .style("font-size", "12px")
        .style("font-weight", "bold")
        .style("fill", "#4E443B")
        .text(d => d.name);
    
    function updateMapVisualization(year) {
        circles.transition()
            .duration(300)
            .attr("fill", d => {
                const currentLife = d.baseLife + (year - 1980) * d.growth;
                const intensity = Math.min(1, (currentLife - 40) / 40);
                return d3.interpolateReds(intensity);
            });
    }
    
    // 初始化
    updateMapVisualization(1980);
}

/**
 * 创建第五章的仪表盘
 * @param {HTMLElement} container - 图表容器
 * @param {Array} data - 数据
 */
function createDashboard(container, data) {
    // 清空容器
    d3.select(container).selectAll("*").remove();
    
    const width = container.clientWidth;
    const height = 500;
    
    // 创建对比选择器
    const selectorContainer = d3.select(container)
        .append("div")
        .attr("class", "dashboard-selector")
        .style("text-align", "center")
        .style("margin-bottom", "20px");
    
    selectorContainer.append("label")
        .text("对比对象: ")
        .style("font-weight", "bold")
        .style("margin-right", "10px");
    
    const selector = selectorContainer.append("select")
        .attr("id", "comparison-selector")
        .style("padding", "5px")
        .style("font-size", "14px")
        .on("change", function() {
            updateDashboard(this.value);
        });
    
    const options = [
        {value: "world", text: "世界平均"},
        {value: "usa", text: "美国"},
        {value: "high-income", text: "高收入国家平均"}
    ];
    
    selector.selectAll("option")
        .data(options)
        .enter().append("option")
        .attr("value", d => d.value)
        .text(d => d.text);
    
    // 创建仪表盘容器
    const dashboardContainer = d3.select(container)
        .append("div")
        .attr("class", "dashboard-grid")
        .style("display", "grid")
        .style("grid-template-columns", "1fr 1fr")
        .style("gap", "20px")
        .style("margin-top", "20px");
    
    // 模块一：大数字卡片
    const statsCard = dashboardContainer.append("div")
        .attr("class", "stats-card")
        .style("background", "#FFF8E7")
        .style("border", "2px solid #B87333")
        .style("border-radius", "10px")
        .style("padding", "20px")
        .style("text-align", "center");
    
    statsCard.append("h3")
        .style("margin", "0 0 15px 0")
        .style("color", "#4E443B")
        .text("2023年预期人口寿命对比");
    
    const chinaStats = statsCard.append("div")
        .attr("class", "china-stats");
    
    chinaStats.append("div")
        .style("font-size", "36px")
        .style("font-weight", "bold")
        .style("color", "#C8102E")
        .style("margin-bottom", "5px")
        .text("78.2岁");
    
    chinaStats.append("div")
        .style("font-size", "14px")
        .style("color", "#4E443B")
        .text("中国");
    
    const comparisonStats = statsCard.append("div")
        .attr("class", "comparison-stats")
        .style("margin-top", "15px");
    
    comparisonStats.append("div")
        .attr("id", "comparison-value")
        .style("font-size", "24px")
        .style("font-weight", "bold")
        .style("color", "#B87333")
        .style("margin-bottom", "5px")
        .text("72.8岁");
    
    comparisonStats.append("div")
        .attr("id", "comparison-label")
        .style("font-size", "14px")
        .style("color", "#4E443B")
        .text("世界平均");
    
    // 模块二：趋势图表
    const trendCard = dashboardContainer.append("div")
        .attr("class", "trend-card")
        .style("background", "#FFF8E7")
        .style("border", "2px solid #B87333")
        .style("border-radius", "10px")
        .style("padding", "20px");
    
    trendCard.append("h3")
        .style("margin", "0 0 15px 0")
        .style("color", "#4E443B")
        .style("text-align", "center")
        .text("2000年以来增长趋势");
    
    const trendChart = trendCard.append("div")
        .attr("id", "trend-chart")
        .style("height", "200px");
    
    // 模块三：健康预期人口寿命
    const haleCard = dashboardContainer.append("div")
        .attr("class", "hale-card")
        .style("background", "#FFF8E7")
        .style("border", "2px solid #B87333")
        .style("border-radius", "10px")
        .style("padding", "20px")
        .style("grid-column", "1 / -1");
    
    haleCard.append("h3")
        .style("margin", "0 0 15px 0")
        .style("color", "#4E443B")
        .style("text-align", "center")
        .text("健康预期人口寿命对比");
    
    const haleChart = haleCard.append("div")
        .attr("id", "hale-chart")
        .style("height", "150px");
    
    // 初始化仪表盘
    updateDashboard("world");
}

// 导出函数供其他模块使用
window.ChartsModule = {
    createChapter1Chart,
    createChapter2Chart,
    createChapter3BarChart,
    createAccelerationChart,
    createWorldMap,
    createDashboard
};
